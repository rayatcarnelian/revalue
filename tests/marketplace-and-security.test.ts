import { afterAll, describe, expect, it } from "vitest";
import { displayUnknown, formatDimensions, formatMyr } from "@/domain/format";
import {
  computeDeterministicMatches,
  executeMarketplaceSearch,
  executeReferenceSearch,
  parseMarketplaceSearchParams,
  serializeMarketplaceQuery,
} from "@/domain/search";
import {
  InquiryInputSchema,
  SourcingRequestInputSchema,
  parseSanitizedResearchCsv,
  sanitizeText,
} from "@/domain/validation";
import { SECTORS } from "@/domain/vocabulary";
import { marketplaceRepo, operationsRepo, repository } from "@/server/repositories/local-demo-repository";

afterAll(async () => {
  await repository.resetDemoStore();
});

describe("Public/private boundary & dataset integrity", () => {
  it("exposes exactly 24 approved demonstration listings and withholds in-review/draft assets", async () => {
    await repository.resetDemoStore();
    const allPrivate = await operationsRepo.listAssets();
    const published = await marketplaceRepo.listPublishedListings();

    expect(allPrivate.length).toBe(26);
    expect(published.length).toBe(24);
    expect(published.every((l) => l.isDemo === true)).toBe(true);

    const publicIds = new Set(published.map((l) => l.id));
    expect(publicIds.has("RV-5001")).toBe(false);
    expect(publicIds.has("RV-5002")).toBe(false);

    const blockedLookup = await marketplaceRepo.getPublishedListingBySlug(
      "undercounter-stainless-shelving-pending",
    );
    expect(blockedLookup).toBeNull();
  });

  it("never leaks private seller fields, minimums, or internal notes into PublicListing payloads", async () => {
    const published = await marketplaceRepo.listPublishedListings();
    const sellers = await operationsRepo.listSellers();
    const serialized = JSON.stringify(published);

    for (const listing of published) {
      expect("sellerId" in listing).toBe(false);
      expect("sellerMinimumMyr" in listing).toBe(false);
      expect("internalNotes" in listing).toBe(false);
    }

    for (const seller of sellers) {
      expect(serialized).not.toContain(seller.businessName);
      expect(serialized).not.toContain(seller.contactName);
    }
  });

  it("displays inspection claims ONLY where corresponding inspection records exist", async () => {
    const published = await marketplaceRepo.listPublishedListings();
    const inspected = published.filter(
      (l) => l.passport.inspection === "independently-inspected",
    );
    const uninspected = published.filter(
      (l) => l.passport.inspection !== "independently-inspected",
    );

    expect(inspected.map((l) => l.id).sort()).toEqual(["RV-3001", "RV-4003"]);
    expect(inspected.every((l) => l.passport.inspectionSummary !== null)).toBe(true);
    expect(uninspected.every((l) => l.passport.inspectionSummary === null)).toBe(true);
  });

  it("covers all 10 nationwide Malaysian B2B sectors in Tier 2 On-Demand Reference catalog", async () => {
    const refs = await marketplaceRepo.listReferenceCatalog();
    expect(refs.length).toBeGreaterThanOrEqual(30);
    expect(SECTORS.length).toBe(10);

    const covered = new Set(refs.map((r) => r.sector));
    for (const sec of SECTORS) {
      expect(covered.has(sec.id)).toBe(true);
    }

    const gaskets = executeReferenceSearch(refs, { q: "gasket" });
    expect(gaskets.items[0]?.id).toBe("REF-1001");

    const sabah = executeReferenceSearch(refs, { region: "sabah-sarawak", q: "chiller" });
    expect(sabah.total).toBeGreaterThanOrEqual(2);
  });
});

describe("Deterministic search, matching and URL serialization", () => {
  it("matches English keywords, Bahasa Malaysia tags, locations and Asset IDs", async () => {
    const catalog = await marketplaceRepo.listPublishedListings();

    const byId = executeMarketplaceSearch(catalog, { q: "RV-3001" });
    expect(byId.engine).toBe("deterministic-keyword");
    expect(byId.items[0]?.id).toBe("RV-3001");

    const byBahasa = executeMarketplaceSearch(catalog, { q: "kerusi" });
    expect(byBahasa.total).toBeGreaterThanOrEqual(3);

    const byFiltered = executeMarketplaceSearch(catalog, {
      category: "stainless-steel",
      maxPrice: 1200,
      sort: "price-asc",
    });
    expect(byFiltered.items.length).toBeGreaterThan(0);
    expect(byFiltered.items.every((i) => i.category === "stainless-steel")).toBe(true);
    expect(byFiltered.items.every((i) => i.askingPriceMyr <= 1200)).toBe(true);
  });

  it("scores deterministic buyer–asset matches transparently", async () => {
    const [catalog, reqs] = await Promise.all([
      marketplaceRepo.listPublishedListings(),
      operationsRepo.listRequirements(),
    ]);
    const pr504 = reqs.find((r) => r.id === "PR-504")!;
    const matches = computeDeterministicMatches(pr504, catalog);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0]!.assetId).toBe("RV-3001");
    expect(matches[0]!.score).toBeGreaterThanOrEqual(70);
  });

  it("round-trips MarketplaceQuery URL parameters including tier, sector and region", () => {
    const qs = serializeMarketplaceQuery({
      q: "chiller",
      tier: "on-demand-reference",
      sector: "kitchen-cold-chain",
      region: "penang-northern",
      sort: "price-asc",
      view: "list",
    });

    const parsed = parseMarketplaceSearchParams(
      Object.fromEntries(new URLSearchParams(qs.slice(1)).entries()),
    );
    expect(parsed.q).toBe("chiller");
    expect(parsed.tier).toBe("on-demand-reference");
    expect(parsed.sector).toBe("kitchen-cold-chain");
    expect(parsed.region).toBe("penang-northern");
    expect(parsed.sort).toBe("price-asc");
    expect(parsed.view).toBe("list");
  });
});

describe("Approval-gated Seller Studio → Yes Sales → Public Marketplace workflow", () => {
  it("withholds Seller Studio submissions until explicitly approved by a founder", async () => {
    await repository.resetDemoStore();
    const res = await repository.createSellerSubmission({
      businessName: "Kedai Roti Melati Demo",
      businessType: "Bakery",
      contactName: "Nadia Tan",
      contactEmail: "nadia@example.com",
      contactPhone: "012-9998888",
      area: "Shah Alam, Selangor",
      preferredRoute: "maximum-recovery",
      clearanceDeadline: "2027-02-01",
      collectionNotes: "Ground floor rear lane, 1-tonne lorry access.",
      dismantlingNotes: "Freestanding, no dismantling.",
      ownershipDeclared: true,
      authorizationGranted: true,
      items: [
        {
          title: "Brushed stainless pastry prep bench",
          subtitle: "180 cm · heavy top",
          category: "stainless-steel",
          manufacturer: null,
          model: null,
          material: "Stainless steel",
          quantity: 2,
          unitLabel: "benches",
          condition: "good",
          conditionNotes: "Clean tops with light marks.",
          knownDefects: ["Minor scuff on leg"],
          askingPriceMyr: 1350,
          sellerMinimumMyr: 1000,
          widthCm: 180,
          depthCm: 70,
          heightCm: 85,
          photoCount: 2,
        },
      ],
    });

    const newAssetId = res.assetIds[0]!;
    const newApprovalId = res.approvalIds[0]!;

    // Must NOT be public before founder approval
    const beforeApproval = await marketplaceRepo.listPublishedListings();
    expect(beforeApproval.some((l) => l.id === newAssetId)).toBe(false);

    // Founder approves publishing in Yes Sales
    await repository.decideApproval({
      approvalId: newApprovalId,
      decision: "approved",
      rationale: "Ownership verified in local test.",
      actor: "Founder A",
    });

    const afterApproval = await marketplaceRepo.listPublishedListings();
    expect(afterApproval.some((l) => l.id === newAssetId)).toBe(true);
  });
});

describe("Formatting honesty, CSV sanitization & input validation", () => {
  it("never fabricates unknown values", () => {
    expect(displayUnknown(null)).toBe("Unknown");
    expect(displayUnknown("   ")).toBe("Unknown");
    expect(formatMyr(null)).toBe("Unknown");
    expect(formatMyr(1920)).toBe("RM 1,920");
    expect(formatDimensions({ widthCm: null, depthCm: null, heightCm: null })).toBe("Unknown");
    expect(formatDimensions({ widthCm: 150, depthCm: 60, heightCm: 85 })).toBe("150 × 60 × 85 cm");
  });

  it("sanitizes CSV research imports from Grok/Gemini/ChatGPT", () => {
    const csv = `company,record_type,source_url\nValid Dealer MY,dealer,https://example.invalid/ok\n,dealer,javascript:alert(1)\nBad URL Dealer,buyer,javascript:evil()`;
    const parsed = parseSanitizedResearchCsv(csv, "grok");
    expect(parsed.valid.length).toBe(2);
    expect(parsed.errors.length).toBe(1);
    expect(parsed.valid[0]!.sourceUrl).toBe("https://example.invalid/ok");
    expect(parsed.valid[1]!.sourceUrl).toBeNull();
  });

  it("validates and sanitizes public form inputs", () => {
    expect(sanitizeText("  Hello\u0000 World  ")).toBe("Hello World");

    const good = InquiryInputSchema.safeParse({
      kind: "on-demand-sourcing",
      referenceId: "REF-1001",
      sector: "spare-parts",
      region: "penang-northern",
      name: "Aina Rahman",
      businessName: "Kedai Kopi Demo",
      email: "AINA@EXAMPLE.COM ",
      phone: "012-0000000",
      preferredContact: "whatsapp",
      quantity: 2,
      message: "Need two replacement chiller door gaskets 620x1200mm in Penang.",
    });
    expect(good.success).toBe(true);

    const validSourcing = SourcingRequestInputSchema.safeParse({
      category: "storage-shelving",
      description: "Looking for ten 5-tier chrome wire shelving units for dry goods room.",
      quantityMin: 10,
      budgetMaxMyr: 1800,
      area: "Klang, Selangor",
      acceptableConditions: ["excellent", "good"],
      requiredBy: "2027-01-30",
      canCollect: true,
      contactName: "Farid Ismail",
      businessName: "Gudang Demo",
      email: "farid@example.com",
      preferredContact: "email",
    });
    expect(validSourcing.success).toBe(true);
  });
});
