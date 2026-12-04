import "server-only";
import fs from "node:fs";
import path from "node:path";
import type {
  Approval,
  Asset,
  AuditEvent,
  BidRoom,
  Buyer,
  CategoryId,
  Commission,
  CommunicationDraft,
  Deal,
  DealStage,
  DealerBid,
  Expense,
  Inquiry,
  ListingStatus,
  ListingSummary,
  MalaysiaRegion,
  Match,
  Partner,
  PublicCollection,
  PublicListing,
  PurchaseRequirement,
  Quotation,
  ReportedCondition,
  ResearchRecord,
  SectorId,
  Seller,
  SourcingReferenceItem,
} from "@/domain/types";
import {
  executeMarketplaceSearch,
  executeReferenceSearch,
  type MarketplaceQuery,
  type ReferenceSearchResult,
  type SearchExecutionResult,
} from "@/domain/search";
import type {
  InquiryInput,
  ParsedCsvImport,
  SellerSubmissionInput,
  SourcingRequestInput,
} from "@/domain/validation";
import { ASSETS, CLEARANCE_PROJECTS } from "@/server/demo-data/assets";
import { PARTNERS, SELLERS } from "@/server/demo-data/parties";
import {
  APPROVALS,
  AUDIT_EVENTS,
  BUYERS,
  COMMISSIONS,
  COMMUNICATION_DRAFTS,
  DEALS,
  EXPENSES,
  INITIAL_INQUIRIES,
  LISTINGS,
  MATCHES,
  PURCHASE_REQUIREMENTS,
  QUOTATIONS,
  RESEARCH_RECORDS,
} from "@/server/demo-data/operations";
import { SOURCING_REFERENCE_CATALOG } from "@/server/demo-data/sourcing-catalog";
import { toListingSummary, toPublicCollection, toPublicListing } from "@/server/projections";

interface RuntimeStore {
  addedAssets: Asset[];
  assetStatusOverrides: Record<string, ListingStatus>;
  addedSellers: Seller[];
  inquiries: Inquiry[];
  sourcingRequirements: PurchaseRequirement[];
  deals: Deal[];
  approvals: Approval[];
  communicationDrafts: CommunicationDraft[];
  quotations: Quotation[];
  commissions: Commission[];
  expenses: Expense[];
  researchRecords: ResearchRecord[];
  bidRooms: BidRoom[];
  auditEvents: AuditEvent[];
}

export interface YesSalesWorkspaceSnapshot {
  adapter: "local-demo";
  assets: Asset[];
  sellers: Seller[];
  buyers: Buyer[];
  partners: Partner[];
  requirements: PurchaseRequirement[];
  inquiries: Inquiry[];
  deals: Deal[];
  matches: Match[];
  approvals: Approval[];
  quotations: Quotation[];
  communicationDrafts: CommunicationDraft[];
  commissions: Commission[];
  expenses: Expense[];
  researchRecords: ResearchRecord[];
  bidRooms: BidRoom[];
  auditEvents: AuditEvent[];
  publishedListings: PublicListing[];
  referenceCatalogCount: number;
}

const SEED_BID_ROOMS: BidRoom[] = [
  {
    id: "BID-401",
    isDemo: true,
    inquiryId: "INQ-1001",
    title: "24× Bentwood Café Chairs + 8× Round Marble Bistro Tables",
    sector: "fb-cafe",
    targetRegion: "klang-valley",
    targetQuantity: 32,
    buyerBudgetMyr: 4600,
    anonymizedSpec:
      "Commercial F&B buyer in Klang Valley requires 24 matching dark bentwood café chairs and 8 round marble-top bistro tables (60cm) in seller-reported Good condition. Must be ready for inspection within 7 days. Buyer identity masked until fee/order award.",
    status: "open",
    awardedBidId: null,
    bids: [
      {
        id: "DB-101",
        bidRoomId: "BID-401",
        dealerName: "Sentosa Kitchen Traders (fictional dealer)",
        dealerArea: "Shah Alam, Selangor",
        wholesalePriceMyr: 3650,
        turnaroundDays: 3,
        includesTransport: true,
        conditionClaim: "good",
        notes: "Have 26 matching chairs and 8 marble pedestals ready in Shah Alam showroom; 1-tonne lorry included.",
        submittedAt: "2026-12-02T14:20:00+08:00",
      },
      {
        id: "DB-102",
        bidRoomId: "BID-401",
        dealerName: "Selatan F&B & Retail Surplus (fictional dealer)",
        dealerArea: "Seremban / KL",
        wholesalePriceMyr: 3900,
        turnaroundDays: 5,
        includesTransport: false,
        conditionClaim: "good",
        notes: "Clean chairs; buyer arranges lorry from Seremban store.",
        submittedAt: "2026-12-02T16:05:00+08:00",
      },
    ],
    createdAt: "2026-12-02T11:30:00+08:00",
  },
  {
    id: "BID-402",
    isDemo: true,
    inquiryId: null,
    title: "4-Door Stainless Upright Chiller + 2× 150cm Prep Worktables",
    sector: "kitchen-cold-chain",
    targetRegion: "penang-northern",
    targetQuantity: 3,
    buyerBudgetMyr: 5200,
    anonymizedSpec:
      "Northern region central kitchen expansion seeking 1× 4-door stainless upright chiller (live pull-down test mandatory) plus 2× 150cm brushed stainless worktables with undershelf. Delivery to George Town / Butterworth.",
    status: "open",
    awardedBidId: null,
    bids: [
      {
        id: "DB-103",
        bidRoomId: "BID-402",
        dealerName: "Utara Commercial Cold & Kitchen (fictional dealer)",
        dealerArea: "Butterworth, Penang",
        wholesalePriceMyr: 4050,
        turnaroundDays: 2,
        includesTransport: true,
        conditionClaim: "good",
        notes: "Chiller tested to 3°C in 25 mins; includes 1-tonne tail-lift delivery to George Town.",
        submittedAt: "2026-12-03T09:40:00+08:00",
      },
    ],
    createdAt: "2026-12-03T08:15:00+08:00",
  },
];

const STORE_DIR = path.join(process.cwd(), ".local-demo");
const STORE_FILE = path.join(STORE_DIR, "runtime-store.json");

function defaultRuntimeStore(): RuntimeStore {
  return {
    addedAssets: [],
    assetStatusOverrides: {},
    addedSellers: [],
    inquiries: [...INITIAL_INQUIRIES],
    sourcingRequirements: [],
    deals: [...DEALS],
    approvals: [...APPROVALS],
    communicationDrafts: [...COMMUNICATION_DRAFTS],
    quotations: [...QUOTATIONS],
    commissions: [...COMMISSIONS],
    expenses: [...EXPENSES],
    researchRecords: [...RESEARCH_RECORDS],
    bidRooms: SEED_BID_ROOMS.map((r) => ({ ...r, bids: [...r.bids] })),
    auditEvents: [...AUDIT_EVENTS],
  };
}

function readRuntimeStore(): RuntimeStore {
  const fallback = defaultRuntimeStore();
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(STORE_FILE, "utf-8")) as Partial<RuntimeStore>;
      return {
        addedAssets: Array.isArray(raw.addedAssets) ? raw.addedAssets : fallback.addedAssets,
        assetStatusOverrides:
          raw.assetStatusOverrides && typeof raw.assetStatusOverrides === "object"
            ? raw.assetStatusOverrides
            : fallback.assetStatusOverrides,
        addedSellers: Array.isArray(raw.addedSellers) ? raw.addedSellers : fallback.addedSellers,
        inquiries: Array.isArray(raw.inquiries) ? raw.inquiries : fallback.inquiries,
        sourcingRequirements: Array.isArray(raw.sourcingRequirements)
          ? raw.sourcingRequirements
          : fallback.sourcingRequirements,
        deals: Array.isArray(raw.deals) ? raw.deals : fallback.deals,
        approvals: Array.isArray(raw.approvals) ? raw.approvals : fallback.approvals,
        communicationDrafts: Array.isArray(raw.communicationDrafts)
          ? raw.communicationDrafts
          : fallback.communicationDrafts,
        quotations: Array.isArray(raw.quotations) ? raw.quotations : fallback.quotations,
        commissions: Array.isArray(raw.commissions) ? raw.commissions : fallback.commissions,
        expenses: Array.isArray(raw.expenses) ? raw.expenses : fallback.expenses,
        researchRecords: Array.isArray(raw.researchRecords)
          ? raw.researchRecords
          : fallback.researchRecords,
        bidRooms: Array.isArray(raw.bidRooms) ? raw.bidRooms : fallback.bidRooms,
        auditEvents: Array.isArray(raw.auditEvents) ? raw.auditEvents : fallback.auditEvents,
      };
    }
  } catch {
    // Fall back to fresh seed store if unreadable.
  }
  return fallback;
}

function writeRuntimeStore(store: RuntimeStore): void {
  try {
    fs.mkdirSync(STORE_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Ignore write failures in read-only environments.
  }
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

class LocalDemoRepository {
  readonly adapterName = "local-demo" as const;

  private readonly partnersById = new Map(PARTNERS.map((p) => [p.id, p]));
  private readonly collectionsById = new Map(CLEARANCE_PROJECTS.map((c) => [c.id, c]));

  private getEffectiveAssets(store: RuntimeStore): Asset[] {
    const merged = [...store.addedAssets, ...ASSETS];
    return merged.map((asset) => {
      const override = store.assetStatusOverrides[asset.id];
      return override ? { ...asset, listingStatus: override } : asset;
    });
  }

  private getEffectiveSellers(store: RuntimeStore): Seller[] {
    return [...store.addedSellers, ...SELLERS];
  }

  private buildPublishedMap(store = readRuntimeStore()): Map<string, PublicListing> {
    const sellersById = new Map(this.getEffectiveSellers(store).map((s) => [s.id, s]));
    const map = new Map<string, PublicListing>();
    for (const asset of this.getEffectiveAssets(store)) {
      const pub = toPublicListing(asset, {
        sellersById,
        partnersById: this.partnersById,
        collectionsById: this.collectionsById,
      });
      if (pub) map.set(pub.id, pub);
    }
    return map;
  }

  /* ------------------------------------------------------------------------ */
  /* Public Marketplace Reads (Tier 1 Ready Lots + Tier 2 On-Demand Reference) */
  /* ------------------------------------------------------------------------ */

  async listPublishedListings(): Promise<PublicListing[]> {
    return Array.from(this.buildPublishedMap().values());
  }

  async listFeaturedListings(limit = 8): Promise<PublicListing[]> {
    const byId = this.buildPublishedMap();
    // Prioritize photographed assets first for the homepage showcase so cards look editorial & cohesive.
    const all = Array.from(byId.values());
    const photographed = all.filter((item) => Boolean(item.images[0]?.src));
    const preferredOrder = [
      "RV-1001",
      "RV-3001",
      "RV-1002",
      "RV-2001",
      "RV-1003",
      "RV-3002",
      "RV-3003",
      "RV-4006",
      "RV-3004",
      "RV-4005",
    ];
    const ranked: PublicListing[] = [];
    for (const id of preferredOrder) {
      const found = byId.get(id);
      if (found) ranked.push(found);
    }
    for (const item of photographed) {
      if (!ranked.some((r) => r.id === item.id)) ranked.push(item);
    }
    for (const l of LISTINGS) {
      const found = byId.get(l.assetId);
      if (found && !ranked.some((r) => r.id === found.id)) ranked.push(found);
    }
    return ranked.slice(0, limit);
  }

  async listSummariesByIds(ids: string[]): Promise<ListingSummary[]> {
    const byId = this.buildPublishedMap();
    return ids
      .map((id) => byId.get(id))
      .filter((l): l is PublicListing => Boolean(l))
      .map(toListingSummary);
  }

  async searchListings(query: MarketplaceQuery): Promise<SearchExecutionResult> {
    const catalog = await this.listPublishedListings();
    return executeMarketplaceSearch(catalog, query);
  }

  async listReferenceCatalog(): Promise<SourcingReferenceItem[]> {
    return SOURCING_REFERENCE_CATALOG;
  }

  async searchReferenceCatalog(query: MarketplaceQuery): Promise<ReferenceSearchResult> {
    return executeReferenceSearch(SOURCING_REFERENCE_CATALOG, query);
  }

  async getReferenceItemBySlug(slug: string): Promise<SourcingReferenceItem | null> {
    return (
      SOURCING_REFERENCE_CATALOG.find(
        (item) => item.slug === slug || item.id.toLowerCase() === slug.toLowerCase(),
      ) ?? null
    );
  }

  async getPublishedListingBySlug(slug: string): Promise<PublicListing | null> {
    const all = await this.listPublishedListings();
    return all.find((l) => l.slug === slug || l.id.toLowerCase() === slug.toLowerCase()) ?? null;
  }

  async getRelatedListings(listing: PublicListing, limit = 4): Promise<PublicListing[]> {
    const all = await this.listPublishedListings();
    return all
      .filter((candidate) => candidate.id !== listing.id)
      .sort((a, b) => {
        const aSameCol = listing.collection && a.collection?.id === listing.collection.id ? 2 : 0;
        const bSameCol = listing.collection && b.collection?.id === listing.collection.id ? 2 : 0;
        if (bSameCol !== aSameCol) return bSameCol - aSameCol;
        const aSameCat = a.category === listing.category ? 1 : 0;
        const bSameCat = b.category === listing.category ? 1 : 0;
        return bSameCat - aSameCat;
      })
      .slice(0, limit);
  }

  async getCategoryCounts(): Promise<Record<CategoryId, number>> {
    const counts: Record<CategoryId, number> = {
      "restaurant-cafe": 0,
      "commercial-furniture": 0,
      "stainless-steel": 0,
      "storage-shelving": 0,
    };
    for (const item of await this.listPublishedListings()) {
      counts[item.category] += 1;
    }
    return counts;
  }

  async listPublishedCollections(): Promise<PublicCollection[]> {
    const byId = this.buildPublishedMap();
    return CLEARANCE_PROJECTS.map((p) => toPublicCollection(p, byId)).filter(
      (c): c is PublicCollection => Boolean(c),
    );
  }

  async getPublishedCollectionBySlug(slug: string): Promise<PublicCollection | null> {
    const cols = await this.listPublishedCollections();
    return cols.find((c) => c.slug === slug || c.id.toLowerCase() === slug.toLowerCase()) ?? null;
  }

  /* ------------------------------------------------------------------------ */
  /* Public → Yes Sales Intake Mutations                                       */
  /* ------------------------------------------------------------------------ */

  async createInquiry(input: InquiryInput): Promise<Inquiry> {
    const store = readRuntimeStore();
    const nextNum = 1001 + store.inquiries.length;
    const now = new Date().toISOString();
    const inquiry: Inquiry = {
      id: `INQ-${nextNum}`,
      isDemo: true,
      kind: input.kind,
      assetId: input.assetId ?? null,
      referenceId: input.referenceId ?? null,
      collectionId: input.collectionId ?? null,
      sector: input.sector ?? null,
      region: input.region ?? "klang-valley",
      budgetMaxMyr: input.budgetMaxMyr ?? null,
      basketItems: input.basketItems,
      name: input.name,
      businessName: input.businessName,
      email: input.email,
      phone: input.phone,
      preferredContact: input.preferredContact,
      quantity: input.quantity ?? null,
      message: input.message,
      status: input.kind === "on-demand-sourcing" || input.kind === "quote-basket" ? "sourcing-hunt" : "submitted",
      assignedDealId: null,
      sourcingNotes: "",
      createdAt: now,
    };
    store.inquiries.unshift(inquiry);
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: "public-marketplace",
      action: `inquiry.${input.kind}.submitted`,
      subjectType: "inquiry",
      subjectId: inquiry.id,
      detail: `Buyer inquiry (${input.kind}) from ${input.businessName} routed into Yes Sales Sourcing Desk.`,
    });
    writeRuntimeStore(store);
    return inquiry;
  }

  async createSourcingRequest(
    input: SourcingRequestInput,
  ): Promise<{ requirementId: string; matchedCount: number }> {
    const store = readRuntimeStore();
    const requirementId = `PR-${600 + store.sourcingRequirements.length + 1}`;
    const now = new Date().toISOString();
    const keywords = input.description
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3)
      .slice(0, 8);

    const req: PurchaseRequirement = {
      id: requirementId,
      isDemo: true,
      buyerId: "B-LOCAL-DEMO",
      category: input.category,
      description: input.description,
      keywords,
      quantityMin: input.quantityMin,
      budgetMaxMyr: input.budgetMaxMyr,
      preferredAreas: [input.area],
      acceptableConditions: input.acceptableConditions,
      requiredBy: input.requiredBy,
      canCollect: input.canCollect,
      status: "open",
      createdAt: now.slice(0, 10),
    };
    store.sourcingRequirements.unshift(req);
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: "public-marketplace",
      action: "sourcing-request.submitted",
      subjectType: "purchase_requirement",
      subjectId: requirementId,
      detail: `Sourcing brief (${input.category}) from ${input.businessName} added to Yes Sales.`,
    });
    writeRuntimeStore(store);

    const candidates = await this.listPublishedListings();
    const matchedCount = candidates.filter(
      (c) =>
        c.category === input.category &&
        input.acceptableConditions.includes(c.condition) &&
        (input.budgetMaxMyr === null || c.askingPriceMyr <= input.budgetMaxMyr),
    ).length;

    return { requirementId, matchedCount };
  }

  /** Section 10 — Multi-asset Seller Studio intake. ALWAYS enters `in-review` + Approval Queue. */
  async createSellerSubmission(
    input: SellerSubmissionInput,
  ): Promise<{ sellerId: string; assetIds: string[]; approvalIds: string[] }> {
    const store = readRuntimeStore();
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const sellerId = `S-${200 + store.addedSellers.length + 1}`;

    const seller: Seller = {
      id: sellerId,
      isDemo: true,
      businessName: `${input.businessName} (submitted demo)`,
      businessType: input.businessType,
      area: input.area,
      contactName: input.contactName,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      reasonForSale: `Submitted via Seller Studio (${input.preferredRoute})`,
      authorization: "authorized",
      ownershipReview: "pending",
      preferredRoute: input.preferredRoute,
      clearanceDeadline: input.clearanceDeadline || null,
      notes: `Collection: ${input.collectionNotes}. Dismantling: ${input.dismantlingNotes}.`,
      createdAt: today,
    };
    store.addedSellers.unshift(seller);

    const assetIds: string[] = [];
    const approvalIds: string[] = [];

    for (const item of input.items) {
      const assetNum = 6000 + store.addedAssets.length + 1;
      const assetId = `RV-${assetNum}`;
      const drawingByCat = {
        "restaurant-cafe": "chair",
        "commercial-furniture": "table-rect",
        "stainless-steel": "worktable",
        "storage-shelving": "rack",
      } as const;
      const drawing = drawingByCat[item.category];

      const asset: Asset = {
        id: assetId,
        isDemo: true,
        slug: `${slugify(item.title)}-${assetId.toLowerCase()}`,
        sellerId,
        category: item.category,
        title: item.title,
        subtitle: item.subtitle || `${item.quantity} ${item.unitLabel} · Seller Studio submission`,
        manufacturer: item.manufacturer || null,
        model: item.model || null,
        material: item.material || null,
        quantity: item.quantity,
        unitLabel: item.unitLabel,
        askingPriceMyr: item.askingPriceMyr,
        unitPriceMyr: item.quantity > 1 ? Math.round(item.askingPriceMyr / item.quantity) : null,
        sellerMinimumMyr: item.sellerMinimumMyr ?? null,
        priceBasis: "per-lot",
        area: input.area,
        condition: item.condition,
        conditionNotes: item.conditionNotes,
        knownDefects: item.knownDefects.filter(Boolean),
        description:
          item.conditionNotes ||
          `Seller-submitted commercial asset (${item.quantity} ${item.unitLabel}) in ${input.area}. Pending Yes Sales review and approval before public listing.`,
        specifications: [
          { label: "Submitted photographs", value: item.photoCount > 0 ? `${item.photoCount} local file(s) attached (demo)` : "None attached" },
          { label: "Preferred recovery route", value: input.preferredRoute },
        ],
        dimensions: {
          widthCm: item.widthCm ?? null,
          depthCm: item.depthCm ?? null,
          heightCm: item.heightCm ?? null,
        },
        fulfilment: {
          collection: input.collectionNotes,
          collectionResponsibility: "buyer",
          dismantling: input.dismantlingNotes,
          dismantlingResponsibility: "by-agreement",
          inspection: "By appointment via ReValue once reviewed.",
          deliveryResponsibility: "buyer",
          installationResponsibility: "buyer",
        },
        availability: "awaiting-confirmation",
        clearanceDeadline: input.clearanceDeadline || null,
        photoEvidence: item.photoCount > 0 ? "seller-photos-received" : "illustrative-only",
        inspection: "not-arranged",
        inspectionRecord: null,
        images: [
          {
            src: null,
            width: 1200,
            height: 896,
            alt: `Placeholder illustration for ${item.title}`,
            kind: "placeholder",
            drawing,
          },
        ],
        drawing,
        tags: [
          ...item.title.toLowerCase().split(/\s+/).filter((w) => w.length >= 3),
          item.category,
          input.area.split(",")[0]!.toLowerCase(),
        ],
        collectionId: null,
        listingStatus: "in-review", // NEVER auto-published!
        history: [
          { date: today, label: "Submitted via Seller Studio — awaiting founder approval", source: "seller-report" },
        ],
        updatedAt: today,
        internalNotes: `Submitted by ${input.businessName} (${input.contactName}). Held in Approval Queue.`,
      };

      store.addedAssets.unshift(asset);
      assetIds.push(assetId);

      const approvalId = `AP-${910 + store.approvals.length + 1}`;
      store.approvals.unshift({
        id: approvalId,
        subjectType: "publishing",
        subjectId: assetId,
        requestedAt: now,
        decision: "pending",
        decidedBy: null,
        rationale: `Seller Studio submission (${item.title}, RM ${item.askingPriceMyr}). Requires founder review before public marketplace publication.`,
      });
      approvalIds.push(approvalId);
    }

    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: "seller-studio",
      action: "seller-submission.held-for-approval",
      subjectType: "seller",
      subjectId: sellerId,
      detail: `Received ${assetIds.length} asset(s) (${assetIds.join(", ")}) from ${input.businessName}. Queued in Approval Queue; not published publicly.`,
    });

    writeRuntimeStore(store);
    return { sellerId, assetIds, approvalIds };
  }

  /* ------------------------------------------------------------------------ */
  /* Yes Sales Operational Reads & Persistent Mutations                        */
  /* ------------------------------------------------------------------------ */

  async getWorkspaceSnapshot(): Promise<YesSalesWorkspaceSnapshot> {
    const store = readRuntimeStore();
    const publishedListings = Array.from(this.buildPublishedMap(store).values());
    return {
      adapter: "local-demo",
      assets: this.getEffectiveAssets(store),
      sellers: this.getEffectiveSellers(store),
      buyers: [...BUYERS],
      partners: [...PARTNERS],
      requirements: [...store.sourcingRequirements, ...PURCHASE_REQUIREMENTS],
      inquiries: store.inquiries,
      deals: store.deals,
      matches: [...MATCHES],
      approvals: store.approvals,
      quotations: store.quotations,
      communicationDrafts: store.communicationDrafts,
      commissions: store.commissions,
      expenses: store.expenses,
      researchRecords: store.researchRecords,
      bidRooms: store.bidRooms,
      auditEvents: store.auditEvents,
      publishedListings,
      referenceCatalogCount: SOURCING_REFERENCE_CATALOG.length,
    };
  }

  /* Blind Multi-Dealer Reverse-Bid Room Operations */
  async getBidRoomById(id: string): Promise<BidRoom | null> {
    const store = readRuntimeStore();
    return store.bidRooms.find((r) => r.id.toLowerCase() === id.toLowerCase()) ?? null;
  }

  async createBidRoom(params: {
    inquiryId: string | null;
    title: string;
    sector: SectorId;
    targetRegion: MalaysiaRegion;
    targetQuantity: number;
    buyerBudgetMyr: number | null;
    anonymizedSpec: string;
    actor: string;
  }): Promise<BidRoom> {
    const store = readRuntimeStore();
    const now = new Date().toISOString();
    const roomId = `BID-${400 + store.bidRooms.length + 1}`;
    const room: BidRoom = {
      id: roomId,
      isDemo: true,
      inquiryId: params.inquiryId,
      title: params.title,
      sector: params.sector,
      targetRegion: params.targetRegion,
      targetQuantity: params.targetQuantity,
      buyerBudgetMyr: params.buyerBudgetMyr,
      anonymizedSpec: params.anonymizedSpec,
      status: "open",
      awardedBidId: null,
      bids: [],
      createdAt: now,
    };
    store.bidRooms.unshift(room);
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: params.actor,
      action: "bid-room.created",
      subjectType: "bid_room",
      subjectId: roomId,
      detail: `Opened Blind Multi-Dealer Bid Room ${roomId} (${params.title}). Buyer identity masked.`,
    });
    writeRuntimeStore(store);
    return room;
  }

  async submitDealerBid(params: {
    bidRoomId: string;
    dealerName: string;
    dealerArea: string;
    wholesalePriceMyr: number;
    turnaroundDays: number;
    includesTransport: boolean;
    conditionClaim: ReportedCondition;
    notes: string;
  }): Promise<DealerBid | null> {
    const store = readRuntimeStore();
    const idx = store.bidRooms.findIndex(
      (r) => r.id.toLowerCase() === params.bidRoomId.toLowerCase(),
    );
    if (idx === -1) return null;
    const room = store.bidRooms[idx]!;
    if (room.status !== "open") return null;

    const now = new Date().toISOString();
    const bid: DealerBid = {
      id: `DB-${100 + room.bids.length + store.bidRooms.length * 5 + 1}`,
      bidRoomId: room.id,
      dealerName: params.dealerName,
      dealerArea: params.dealerArea,
      wholesalePriceMyr: params.wholesalePriceMyr,
      turnaroundDays: params.turnaroundDays,
      includesTransport: params.includesTransport,
      conditionClaim: params.conditionClaim,
      notes: params.notes,
      submittedAt: now,
    };
    store.bidRooms[idx] = { ...room, bids: [bid, ...room.bids] };
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: `dealer-portal:${params.dealerName}`,
      action: "bid-room.bid-submitted",
      subjectType: "bid_room",
      subjectId: room.id,
      detail: `Blind wholesale bid RM ${params.wholesalePriceMyr} (${params.turnaroundDays}d turnaround) submitted by ${params.dealerName}.`,
    });
    writeRuntimeStore(store);
    return bid;
  }

  async awardBidRoom(params: {
    bidRoomId: string;
    bidId: string;
    buyerQuoteMyr: number;
    actor: string;
  }): Promise<{ room: BidRoom; deal: Deal; approval: Approval } | null> {
    const store = readRuntimeStore();
    const rIdx = store.bidRooms.findIndex((r) => r.id === params.bidRoomId);
    if (rIdx === -1) return null;
    const room = store.bidRooms[rIdx]!;
    const winningBid = room.bids.find((b) => b.id === params.bidId);
    if (!winningBid) return null;

    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const updatedRoom: BidRoom = { ...room, status: "awarded", awardedBidId: winningBid.id };
    store.bidRooms[rIdx] = updatedRoom;

    const spreadMyr = Math.max(0, params.buyerQuoteMyr - winningBid.wholesalePriceMyr);
    const effectiveRate =
      params.buyerQuoteMyr > 0 ? Number((spreadMyr / params.buyerQuoteMyr).toFixed(3)) : 0.1;

    const dealId = `D-${300 + store.deals.length + 1}`;
    const deal: Deal = {
      id: dealId,
      isDemo: true,
      title: `[Bid Award ${room.id}] ${room.title} via ${winningBid.dealerName.split(" (")[0]}`,
      assetIds: [],
      buyerId: "B-401",
      sellerId: "S-101",
      route: "sourcing",
      stage: "offer",
      grossValueMyr: params.buyerQuoteMyr,
      feeRate: effectiveRate,
      updatedAt: today,
    };
    store.deals.unshift(deal);
    store.commissions.unshift({
      id: `CM-${String(store.commissions.length + 1).padStart(2, "0")}`,
      dealId,
      rate: effectiveRate,
      amountMyr: spreadMyr,
      status: "illustrative",
    });

    const quoteId = `Q-${700 + store.quotations.length + 1}`;
    store.quotations.unshift({
      id: quoteId,
      dealId,
      amountMyr: params.buyerQuoteMyr,
      validUntil: today,
      status: "awaiting-approval",
    });

    const approval: Approval = {
      id: `AP-${910 + store.approvals.length + 1}`,
      subjectType: "quotation",
      subjectId: quoteId,
      requestedAt: now,
      decision: "pending",
      decidedBy: null,
      rationale: `Awarded ${winningBid.dealerName} at RM ${winningBid.wholesalePriceMyr} wholesale → buyer quote RM ${params.buyerQuoteMyr} (RM ${spreadMyr} net spread). Approve to issue quotation.`,
    };
    store.approvals.unshift(approval);
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: params.actor,
      action: "bid-room.awarded",
      subjectType: "bid_room",
      subjectId: room.id,
      detail: `Awarded ${winningBid.id} (${winningBid.dealerName}) → Created ${dealId} & queued ${approval.id}.`,
    });

    writeRuntimeStore(store);
    return { room: updatedRoom, deal, approval };
  }

  async updateInquiry(params: {
    inquiryId: string;
    status?: Inquiry["status"];
    sourcingNotes?: string;
    actor: string;
  }): Promise<Inquiry | null> {
    const store = readRuntimeStore();
    const idx = store.inquiries.findIndex((i) => i.id === params.inquiryId);
    if (idx === -1) return null;
    const prev = store.inquiries[idx]!;
    const updated: Inquiry = {
      ...prev,
      status: params.status ?? prev.status,
      sourcingNotes: params.sourcingNotes !== undefined ? params.sourcingNotes : prev.sourcingNotes,
    };
    store.inquiries[idx] = updated;
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: new Date().toISOString(),
      actor: params.actor,
      action: "inquiry.updated",
      subjectType: "inquiry",
      subjectId: updated.id,
      detail: `Inquiry ${updated.id} moved to "${updated.status}".`,
    });
    writeRuntimeStore(store);
    return updated;
  }

  async convertInquiryToDeal(params: {
    inquiryId: string;
    route: Deal["route"];
    grossValueMyr: number;
    feeRate: number;
    actor: string;
  }): Promise<{ deal: Deal; approval: Approval } | null> {
    const store = readRuntimeStore();
    const idx = store.inquiries.findIndex((i) => i.id === params.inquiryId);
    if (idx === -1) return null;
    const inq = store.inquiries[idx]!;
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const dealId = `D-${300 + store.deals.length + 1}`;
    const deal: Deal = {
      id: dealId,
      isDemo: true,
      title: `${inq.businessName} — ${inq.assetId ?? inq.referenceId ?? "Custom B2B sourcing"}`,
      assetIds: inq.assetId ? [inq.assetId] : [],
      buyerId: "B-401",
      sellerId: "S-101",
      route: params.route,
      stage: "offer",
      grossValueMyr: params.grossValueMyr,
      feeRate: params.feeRate,
      updatedAt: today,
    };
    store.deals.unshift(deal);
    store.inquiries[idx] = { ...inq, status: "offer", assignedDealId: dealId };

    const commAmount = Math.round(params.grossValueMyr * params.feeRate);
    store.commissions.unshift({
      id: `CM-${String(store.commissions.length + 1).padStart(2, "0")}`,
      dealId,
      rate: params.feeRate,
      amountMyr: commAmount,
      status: "illustrative",
    });

    const quoteId = `Q-${700 + store.quotations.length + 1}`;
    store.quotations.unshift({
      id: quoteId,
      dealId,
      amountMyr: params.grossValueMyr,
      validUntil: today,
      status: "awaiting-approval",
    });

    const approval: Approval = {
      id: `AP-${910 + store.approvals.length + 1}`,
      subjectType: "quotation",
      subjectId: quoteId,
      requestedAt: now,
      decision: "pending",
      decidedBy: null,
      rationale: `Offer for ${deal.title} (RM ${params.grossValueMyr.toLocaleString("en-MY")}, ${Math.round(params.feeRate * 100)}% fee). Human founder approval required before sending.`,
    };
    store.approvals.unshift(approval);
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: params.actor,
      action: "deal.created-from-inquiry",
      subjectType: "deal",
      subjectId: dealId,
      detail: `Converted ${inq.id} into ${dealId} and queued quotation ${quoteId} for founder approval.`,
    });
    writeRuntimeStore(store);
    return { deal, approval };
  }

  async updateDealStage(params: {
    dealId: string;
    stage: DealStage;
    actor: string;
  }): Promise<Deal | null> {
    const store = readRuntimeStore();
    const idx = store.deals.findIndex((d) => d.id === params.dealId);
    if (idx === -1) return null;
    const today = new Date().toISOString().slice(0, 10);
    const updated: Deal = { ...store.deals[idx]!, stage: params.stage, updatedAt: today };
    store.deals[idx] = updated;
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: new Date().toISOString(),
      actor: params.actor,
      action: "deal.stage-changed",
      subjectType: "deal",
      subjectId: updated.id,
      detail: `Deal ${updated.id} moved to "${params.stage}".`,
    });
    writeRuntimeStore(store);
    return updated;
  }

  async decideApproval(params: {
    approvalId: string;
    decision: "approved" | "rejected";
    rationale: string;
    actor: string;
  }): Promise<Approval | null> {
    const store = readRuntimeStore();
    const idx = store.approvals.findIndex((a) => a.id === params.approvalId);
    if (idx === -1) return null;
    const prev = store.approvals[idx]!;
    const updated: Approval = {
      ...prev,
      decision: params.decision,
      decidedBy: params.actor,
      rationale: params.rationale || prev.rationale,
    };
    store.approvals[idx] = updated;

    // Apply consequential state update ONLY upon explicit founder approval
    if (prev.subjectType === "publishing") {
      store.assetStatusOverrides[prev.subjectId] =
        params.decision === "approved" ? "published" : "withdrawn";
    } else if (prev.subjectType === "communication") {
      const cIdx = store.communicationDrafts.findIndex((c) => c.id === prev.subjectId);
      if (cIdx !== -1) {
        store.communicationDrafts[cIdx] = {
          ...store.communicationDrafts[cIdx]!,
          status: params.decision === "approved" ? "approved" : "discarded",
        };
      }
    } else if (prev.subjectType === "quotation") {
      const qIdx = store.quotations.findIndex((q) => q.id === prev.subjectId);
      if (qIdx !== -1) {
        store.quotations[qIdx] = {
          ...store.quotations[qIdx]!,
          status: params.decision === "approved" ? "approved" : "draft",
        };
      }
    }

    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: new Date().toISOString(),
      actor: params.actor,
      action: `approval.${params.decision}`,
      subjectType: prev.subjectType,
      subjectId: prev.subjectId,
      detail: `${params.actor} ${params.decision} ${prev.subjectType} (${prev.subjectId}). ${params.rationale}`,
    });
    writeRuntimeStore(store);
    return updated;
  }

  async requestAssetStatusChange(params: {
    assetId: string;
    targetStatus: ListingStatus;
    actor: string;
  }): Promise<{ queuedApprovalId?: string; status: ListingStatus }> {
    const store = readRuntimeStore();
    const now = new Date().toISOString();
    if (params.targetStatus === "published") {
      // Mandatory founder approval gate for publishing!
      const approvalId = `AP-${910 + store.approvals.length + 1}`;
      store.approvals.unshift({
        id: approvalId,
        subjectType: "publishing",
        subjectId: params.assetId,
        requestedAt: now,
        decision: "pending",
        decidedBy: null,
        rationale: `Publication requested for ${params.assetId} by ${params.actor}. Approve in Approval Queue to publish publicly.`,
      });
      store.auditEvents.unshift({
        id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
        at: now,
        actor: params.actor,
        action: "asset.publish-requested",
        subjectType: "asset",
        subjectId: params.assetId,
        detail: `Queued ${approvalId} for mandatory human publishing approval.`,
      });
      writeRuntimeStore(store);
      return { queuedApprovalId: approvalId, status: "in-review" };
    }
    store.assetStatusOverrides[params.assetId] = params.targetStatus;
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: params.actor,
      action: "asset.status-changed",
      subjectType: "asset",
      subjectId: params.assetId,
      detail: `Asset ${params.assetId} set to "${params.targetStatus}".`,
    });
    writeRuntimeStore(store);
    return { status: params.targetStatus };
  }

  async createCommunicationDraft(params: {
    recipientType: CommunicationDraft["recipientType"];
    recipientId: string;
    channel: CommunicationDraft["channel"];
    subject: string;
    body: string;
    generatedBy: CommunicationDraft["generatedBy"];
    actor: string;
  }): Promise<{ draft: CommunicationDraft; approval: Approval }> {
    const store = readRuntimeStore();
    const now = new Date().toISOString();
    const draftId = `CD-${800 + store.communicationDrafts.length + 1}`;
    const draft: CommunicationDraft = {
      id: draftId,
      recipientType: params.recipientType,
      recipientId: params.recipientId,
      channel: params.channel,
      subject: params.subject,
      body: params.body,
      status: "awaiting-approval",
      generatedBy: params.generatedBy,
    };
    store.communicationDrafts.unshift(draft);
    const approval: Approval = {
      id: `AP-${910 + store.approvals.length + 1}`,
      subjectType: "communication",
      subjectId: draftId,
      requestedAt: now,
      decision: "pending",
      decidedBy: null,
      rationale: `External ${params.channel} draft "${params.subject}" requires founder approval before manual sending.`,
    };
    store.approvals.unshift(approval);
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: params.actor,
      action: "communication.draft-created",
      subjectType: "communication",
      subjectId: draftId,
      detail: `Created ${params.channel} draft (${params.generatedBy}) and queued ${approval.id}.`,
    });
    writeRuntimeStore(store);
    return { draft, approval };
  }

  async markDraftSentManually(draftId: string, actor: string): Promise<CommunicationDraft | null> {
    const store = readRuntimeStore();
    const idx = store.communicationDrafts.findIndex((d) => d.id === draftId);
    if (idx === -1) return null;
    const prev = store.communicationDrafts[idx]!;
    if (prev.status !== "approved") return null;
    const updated: CommunicationDraft = { ...prev, status: "sent-manually" };
    store.communicationDrafts[idx] = updated;
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: new Date().toISOString(),
      actor,
      action: "communication.marked-sent-manually",
      subjectType: "communication",
      subjectId: draftId,
      detail: `${actor} confirmed manual delivery of approved message ${draftId}.`,
    });
    writeRuntimeStore(store);
    return updated;
  }

  async addExpense(params: {
    dealId: string | null;
    description: string;
    amountMyr: number;
    actor: string;
  }): Promise<Expense> {
    const store = readRuntimeStore();
    const now = new Date().toISOString();
    const expense: Expense = {
      id: `EX-${String(store.expenses.length + 1).padStart(2, "0")}`,
      dealId: params.dealId,
      description: params.description,
      amountMyr: params.amountMyr,
      incurredOn: now.slice(0, 10),
    };
    store.expenses.unshift(expense);
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor: params.actor,
      action: "finance.expense-logged",
      subjectType: "expense",
      subjectId: expense.id,
      detail: `Logged illustrative direct cost RM ${params.amountMyr} (${params.description}).`,
    });
    writeRuntimeStore(store);
    return expense;
  }

  async importResearchRecords(
    parsed: ParsedCsvImport["valid"],
    actor: string,
  ): Promise<ResearchRecord[]> {
    const store = readRuntimeStore();
    const now = new Date().toISOString();
    const added: ResearchRecord[] = [];
    for (const row of parsed) {
      const rec: ResearchRecord = {
        id: `RR-${String(store.researchRecords.length + 1).padStart(2, "0")}`,
        source: row.source,
        recordType: row.recordType,
        name: row.name,
        sourceUrl: row.sourceUrl,
        checkedOn: row.checkedOn || now.slice(0, 10),
        verification: "unverified",
        raw: row.raw,
      };
      store.researchRecords.unshift(rec);
      added.push(rec);
    }
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: now,
      actor,
      action: "research.csv-imported",
      subjectType: "research",
      subjectId: `batch-${added.length}`,
      detail: `Imported ${added.length} sanitized research record(s) into Yes Sales.`,
    });
    writeRuntimeStore(store);
    return added;
  }

  async updateResearchVerification(
    recordId: string,
    verification: ResearchRecord["verification"],
    actor: string,
  ): Promise<ResearchRecord | null> {
    const store = readRuntimeStore();
    const idx = store.researchRecords.findIndex((r) => r.id === recordId);
    if (idx === -1) return null;
    store.researchRecords[idx] = { ...store.researchRecords[idx]!, verification };
    store.auditEvents.unshift({
      id: `AE-${String(store.auditEvents.length + 1).padStart(3, "0")}`,
      at: new Date().toISOString(),
      actor,
      action: `research.${verification}`,
      subjectType: "research",
      subjectId: recordId,
      detail: `Marked research lead ${recordId} as ${verification}.`,
    });
    writeRuntimeStore(store);
    return store.researchRecords[idx]!;
  }

  async resetDemoStore(): Promise<void> {
    writeRuntimeStore(defaultRuntimeStore());
  }

  /* Legacy convenience accessors kept intact for existing tests */
  async listAssets(): Promise<Asset[]> {
    return this.getEffectiveAssets(readRuntimeStore());
  }
  async listSellers(): Promise<Seller[]> {
    return this.getEffectiveSellers(readRuntimeStore());
  }
  async listBuyers(): Promise<Buyer[]> {
    return [...BUYERS];
  }
  async listPartners(): Promise<Partner[]> {
    return [...PARTNERS];
  }
  async listRequirements(): Promise<PurchaseRequirement[]> {
    return [...readRuntimeStore().sourcingRequirements, ...PURCHASE_REQUIREMENTS];
  }
  async listDeals(): Promise<Deal[]> {
    return readRuntimeStore().deals;
  }
  async listApprovals(): Promise<Approval[]> {
    return readRuntimeStore().approvals;
  }
  async listInquiries(): Promise<Inquiry[]> {
    return readRuntimeStore().inquiries;
  }
  async listAuditEvents(): Promise<AuditEvent[]> {
    return readRuntimeStore().auditEvents;
  }
}

export const repository = new LocalDemoRepository();
export const marketplaceRepo = repository;
export const operationsRepo = repository;
