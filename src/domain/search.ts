import type {
  Area,
  AvailabilityStatus,
  CatalogTier,
  CategoryId,
  MalaysiaRegion,
  PublicListing,
  PurchaseRequirement,
  ReportedCondition,
  SectorId,
  SourcingReferenceItem,
} from "./types";
import { CONDITIONS, SECTOR_BY_ID } from "./vocabulary";
import { scoreFuzzyToken } from "./ai-engine/hybrid-search";

export type SortOption = "relevance" | "price-asc" | "price-desc" | "updated-desc" | "quantity-desc";

export interface MarketplaceQuery {
  q?: string;
  tier?: "all" | CatalogTier;
  sector?: SectorId;
  region?: MalaysiaRegion;
  category?: CategoryId;
  areas?: Area[];
  conditions?: ReportedCondition[];
  availability?: AvailabilityStatus;
  minPrice?: number;
  maxPrice?: number;
  minQty?: number;
  inspectedOnly?: boolean;
  sort?: SortOption;
  view?: "grid" | "list";
}

export interface SearchExecutionResult {
  items: PublicListing[];
  total: number;
  /** Explicitly states the engine used — never pretends deterministic keyword matching is AI. */
  engine: "deterministic-keyword";
  appliedTokens: string[];
}

export interface ReferenceSearchResult {
  items: SourcingReferenceItem[];
  total: number;
  engine: "deterministic-keyword";
  appliedTokens: string[];
}

/**
 * Architecture seam for future semantic/vector search (e.g. pgvector / Supabase embeddings).
 * Not activated in the pre-launch local prototype so zero external API credentials are required.
 */
export interface SemanticSearchProvider {
  readonly providerId: string;
  readonly isConfigured: boolean;
  rankByQuery(query: string, candidates: PublicListing[]): Promise<PublicListing[]>;
}

export const unconfiguredSemanticSearchProvider: SemanticSearchProvider = {
  providerId: "unconfigured-local",
  isConfigured: false,
  async rankByQuery(_query, candidates) {
    return candidates;
  },
};

export function mapCategoryToSectors(category: CategoryId): SectorId[] {
  switch (category) {
    case "restaurant-cafe":
      return ["fb-cafe"];
    case "commercial-furniture":
      return ["office-workspace", "hospitality-hotel", "fb-cafe"];
    case "stainless-steel":
      return ["kitchen-cold-chain", "smallwares-fixtures"];
    case "storage-shelving":
      return ["warehouse-logistics", "retail-minimart"];
  }
}

export function listingMatchesSector(listing: PublicListing, sector: SectorId): boolean {
  const def = SECTOR_BY_ID[sector];
  if (!def.readyLotCategory) return false;
  if (sector === "office-workspace") {
    return (
      listing.category === "commercial-furniture" &&
      (listing.tags.includes("office") || listing.tags.includes("desk") || listing.tags.includes("meeting table"))
    );
  }
  if (sector === "hospitality-hotel") {
    return (
      listing.category === "commercial-furniture" &&
      (listing.tags.includes("hotel") || listing.tags.includes("dining") || listing.tags.includes("lounge"))
    );
  }
  if (sector === "retail-minimart") {
    return listing.category === "storage-shelving" && listing.tags.includes("retail");
  }
  if (sector === "warehouse-logistics") {
    return listing.category === "storage-shelving" && !listing.tags.includes("retail");
  }
  return listing.category === def.readyLotCategory;
}

function tokenize(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

/** Scores a Ready Lot using exact match, EN/BM commercial synonyms, and Levenshtein fuzzy typo tolerance. */
export function scoreListingRelevance(listing: PublicListing, tokens: string[]): number {
  if (tokens.length === 0) return 1;
  const fields = {
    id: listing.id.toLowerCase(),
    title: `${listing.title} ${listing.subtitle}`.toLowerCase(),
    tags: listing.tags.join(" ").toLowerCase(),
    area: listing.area.toLowerCase(),
    body: `${listing.description} ${listing.material ?? ""} ${listing.specifications
      .map((s) => `${s.label} ${s.value ?? ""}`)
      .join(" ")}`.toLowerCase(),
  };

  let totalScore = 0;
  for (const token of tokens) {
    const res = scoreFuzzyToken(token, fields);
    if (res.points === 0) return 0;
    totalScore += res.points;
  }
  return totalScore;
}

/** Scores an On-Demand Sourcing Reference item with EN/BM synonym + fuzzy typo tolerance. */
export function scoreReferenceRelevance(item: SourcingReferenceItem, tokens: string[]): number {
  if (tokens.length === 0) return 1;
  const fields = {
    id: item.id.toLowerCase(),
    title: `${item.title} ${item.subtitle}`.toLowerCase(),
    tags: item.tags.join(" ").toLowerCase(),
    area: item.coverageRegions.join(" ").toLowerCase(),
    body: `${item.sourcingNotes} ${item.typicalSpecs.map((s) => `${s.label} ${s.value}`).join(" ")}`.toLowerCase(),
  };

  let totalScore = 0;
  for (const token of tokens) {
    const res = scoreFuzzyToken(token, fields);
    if (res.points === 0) return 0;
    totalScore += res.points;
  }
  return totalScore;
}

export function executeMarketplaceSearch(
  catalog: PublicListing[],
  query: MarketplaceQuery,
): SearchExecutionResult {
  if (query.tier === "on-demand-reference") {
    return { items: [], total: 0, engine: "deterministic-keyword", appliedTokens: tokenize(query.q) };
  }
  // Ready lots are currently located in Klang Valley; if user restricts to another Malaysian region, Tier 1 returns 0 while Tier 2 shows nationwide coverage.
  if (query.region && query.region !== "klang-valley") {
    return { items: [], total: 0, engine: "deterministic-keyword", appliedTokens: tokenize(query.q) };
  }

  const tokens = tokenize(query.q);
  const scored: { listing: PublicListing; score: number }[] = [];

  for (const listing of catalog) {
    if (query.category && listing.category !== query.category) continue;
    if (query.sector && !listingMatchesSector(listing, query.sector)) continue;
    if (query.areas && query.areas.length > 0 && !query.areas.includes(listing.area)) continue;
    if (
      query.conditions &&
      query.conditions.length > 0 &&
      !query.conditions.includes(listing.condition)
    ) {
      continue;
    }
    if (query.availability && listing.availability !== query.availability) continue;
    if (query.minPrice !== undefined && listing.askingPriceMyr < query.minPrice) continue;
    if (query.maxPrice !== undefined && listing.askingPriceMyr > query.maxPrice) continue;
    if (query.minQty !== undefined && listing.quantity < query.minQty) continue;
    if (query.inspectedOnly && listing.passport.inspection !== "independently-inspected") continue;

    const score = scoreListingRelevance(listing, tokens);
    if (score === 0) continue;
    scored.push({ listing, score });
  }

  const sort: SortOption = query.sort ?? "relevance";
  scored.sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.listing.askingPriceMyr - b.listing.askingPriceMyr;
      case "price-desc":
        return b.listing.askingPriceMyr - a.listing.askingPriceMyr;
      case "quantity-desc":
        return b.listing.quantity - a.listing.quantity;
      case "updated-desc":
        return b.listing.updatedAt.localeCompare(a.listing.updatedAt);
      case "relevance":
      default: {
        if (tokens.length > 0 && b.score !== a.score) return b.score - a.score;
        const condDiff = CONDITIONS[b.listing.condition].rank - CONDITIONS[a.listing.condition].rank;
        if (condDiff !== 0) return condDiff;
        return a.listing.id.localeCompare(b.listing.id);
      }
    }
  });

  return {
    items: scored.map((s) => s.listing),
    total: scored.length,
    engine: "deterministic-keyword",
    appliedTokens: tokens,
  };
}

export function executeReferenceSearch(
  catalog: SourcingReferenceItem[],
  query: MarketplaceQuery,
): ReferenceSearchResult {
  if (query.tier === "ready-lot" || query.inspectedOnly) {
    return { items: [], total: 0, engine: "deterministic-keyword", appliedTokens: tokenize(query.q) };
  }

  const tokens = tokenize(query.q);
  const scored: { item: SourcingReferenceItem; score: number }[] = [];

  for (const item of catalog) {
    if (query.sector && item.sector !== query.sector) continue;
    if (query.category) {
      const mapped = mapCategoryToSectors(query.category);
      if (!mapped.includes(item.sector)) continue;
    }
    if (query.region && !item.coverageRegions.includes(query.region)) continue;
    if (query.minPrice !== undefined && item.indicativeMaxMyr < query.minPrice) continue;
    if (query.maxPrice !== undefined && item.indicativeMinMyr > query.maxPrice) continue;

    const score = scoreReferenceRelevance(item, tokens);
    if (score === 0) continue;
    scored.push({ item, score });
  }

  const sort: SortOption = query.sort ?? "relevance";
  scored.sort((a, b) => {
    if (sort === "price-asc") return a.item.indicativeMinMyr - b.item.indicativeMinMyr;
    if (sort === "price-desc") return b.item.indicativeMaxMyr - a.item.indicativeMaxMyr;
    if (tokens.length > 0 && b.score !== a.score) return b.score - a.score;
    return a.item.id.localeCompare(b.item.id);
  });

  return {
    items: scored.map((s) => s.item),
    total: scored.length,
    engine: "deterministic-keyword",
    appliedTokens: tokens,
  };
}

/** Deterministic scoring engine used inside Yes Sales Matching Workbench (transparent, zero fake AI). */
export interface ComputedMatchCandidate {
  assetId: string;
  assetTitle: string;
  askingPriceMyr: number;
  area: string;
  score: number;
  reasons: { criterion: string; points: number; detail: string }[];
}

export function computeDeterministicMatches(
  requirement: PurchaseRequirement,
  listings: PublicListing[],
): ComputedMatchCandidate[] {
  const results: ComputedMatchCandidate[] = [];

  for (const listing of listings) {
    const reasons: { criterion: string; points: number; detail: string }[] = [];
    let score = 0;

    if (listing.category === requirement.category) {
      score += 35;
      reasons.push({ criterion: "Category", points: 35, detail: `Matches ${requirement.category}` });
    }

    const reqKeywords = requirement.keywords.map((k) => k.toLowerCase());
    const haystack = `${listing.title} ${listing.subtitle} ${listing.tags.join(" ")}`.toLowerCase();
    const matchedKw = reqKeywords.filter((kw) => kw.length >= 2 && haystack.includes(kw));
    if (matchedKw.length > 0) {
      const pts = Math.min(25, matchedKw.length * 8);
      score += pts;
      reasons.push({
        criterion: "Keywords",
        points: pts,
        detail: `Matched terms: ${matchedKw.slice(0, 4).join(", ")}`,
      });
    }

    if (
      requirement.preferredAreas.some(
        (a) => a.toLowerCase().includes(listing.area.split(",")[0]!.toLowerCase()),
      )
    ) {
      score += 18;
      reasons.push({ criterion: "Location", points: 18, detail: `In preferred area (${listing.area})` });
    }

    if (requirement.budgetMaxMyr === null || listing.askingPriceMyr <= requirement.budgetMaxMyr) {
      score += 12;
      reasons.push({ criterion: "Budget", points: 12, detail: `Within buyer budget ceiling` });
    }

    if (requirement.acceptableConditions.includes(listing.condition)) {
      score += 10;
      reasons.push({
        criterion: "Condition",
        points: 10,
        detail: `Seller-reported ${listing.condition} is acceptable`,
      });
    }

    if (score >= 40) {
      results.push({
        assetId: listing.id,
        assetTitle: listing.title,
        askingPriceMyr: listing.askingPriceMyr,
        area: listing.area,
        score: Math.min(100, score),
        reasons,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 5);
}

/** Parses URL search parameters into a validated `MarketplaceQuery`. */
export function parseMarketplaceSearchParams(
  raw: Record<string, string | string[] | undefined>,
): MarketplaceQuery {
  const first = (key: string): string | undefined => {
    const v = raw[key];
    return Array.isArray(v) ? v[0] : v;
  };
  const list = (key: string): string[] => {
    const v = raw[key];
    if (!v) return [];
    const arr = Array.isArray(v) ? v : v.split(",");
    return arr.map((s) => s.trim()).filter(Boolean);
  };
  const num = (key: string): number | undefined => {
    const v = first(key);
    if (!v) return undefined;
    const parsed = Number(v);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
  };

  const validCategories: CategoryId[] = [
    "restaurant-cafe",
    "commercial-furniture",
    "stainless-steel",
    "storage-shelving",
  ];
  const validSectors: SectorId[] = [
    "fb-cafe",
    "kitchen-cold-chain",
    "office-workspace",
    "retail-minimart",
    "warehouse-logistics",
    "hospitality-hotel",
    "industrial-workshop",
    "clinic-salon",
    "smallwares-fixtures",
    "spare-parts",
  ];
  const validRegions: MalaysiaRegion[] = [
    "klang-valley",
    "penang-northern",
    "johor-southern",
    "east-coast",
    "sabah-sarawak",
  ];
  const validConditions: ReportedCondition[] = ["excellent", "good", "fair", "needs-attention"];
  const validSorts: SortOption[] = [
    "relevance",
    "price-asc",
    "price-desc",
    "updated-desc",
    "quantity-desc",
  ];

  const cat = first("category") as CategoryId | undefined;
  const sec = first("sector") as SectorId | undefined;
  const reg = first("region") as MalaysiaRegion | undefined;
  const tier = first("tier");
  const sort = first("sort") as SortOption | undefined;
  const view = first("view");
  const avail = first("availability");

  return {
    q: first("q")?.trim() || undefined,
    tier:
      tier === "ready-lot" || tier === "on-demand-reference" || tier === "all"
        ? tier
        : "all",
    sector: sec && validSectors.includes(sec) ? sec : undefined,
    region: reg && validRegions.includes(reg) ? reg : undefined,
    category: cat && validCategories.includes(cat) ? cat : undefined,
    areas: list("area") as Area[],
    conditions: list("condition").filter((c): c is ReportedCondition =>
      validConditions.includes(c as ReportedCondition),
    ),
    availability:
      avail === "reported-available" || avail === "awaiting-confirmation" ? avail : undefined,
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    minQty: num("minQty"),
    inspectedOnly: first("inspected") === "1",
    sort: sort && validSorts.includes(sort) ? sort : "relevance",
    view: view === "list" ? "list" : "grid",
  };
}

export function serializeMarketplaceQuery(query: MarketplaceQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.tier && query.tier !== "all") params.set("tier", query.tier);
  if (query.sector) params.set("sector", query.sector);
  if (query.region) params.set("region", query.region);
  if (query.category) params.set("category", query.category);
  if (query.areas && query.areas.length > 0) params.set("area", query.areas.join(","));
  if (query.conditions && query.conditions.length > 0) {
    params.set("condition", query.conditions.join(","));
  }
  if (query.availability) params.set("availability", query.availability);
  if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
  if (query.minQty !== undefined) params.set("minQty", String(query.minQty));
  if (query.inspectedOnly) params.set("inspected", "1");
  if (query.sort && query.sort !== "relevance") params.set("sort", query.sort);
  if (query.view && query.view !== "grid") params.set("view", query.view);
  const str = params.toString();
  return str ? `?${str}` : "";
}
