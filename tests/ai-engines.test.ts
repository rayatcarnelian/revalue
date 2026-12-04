import { describe, expect, it } from "vitest";
import { executeMarketplaceSearch, executeReferenceSearch } from "@/domain/search";
import { generateSpaceToKitPlan } from "@/domain/ai-engine/space-kit-engine";
import { computeLorryPacking, evaluateAccessFit } from "@/domain/ai-engine/spatial-logistics";
import {
  computeAssetIntelligence,
  computePassportIntegrityFingerprint,
} from "@/domain/ai-engine/pricing-intelligence";
import { parseMessySellerText } from "@/domain/ai-engine/intake-extractor";
import { buildYesSalesPlaybook } from "@/domain/ai-engine/sourcing-playbook";
import { marketplaceRepo, operationsRepo } from "@/server/repositories/local-demo-repository";

describe("6 Frontier Deep-Tech Engines (2026–2031)", () => {
  it("1. Hybrid Bilingual EN/BM + Fuzzy Typo Search finds typos and Bahasa terms", async () => {
    const [lots, refs] = await Promise.all([
      marketplaceRepo.listPublishedListings(),
      marketplaceRepo.listReferenceCatalog(),
    ]);

    // Real typo tolerance ("stanless worktabel" -> stainless worktable)
    const typoMatch = executeMarketplaceSearch(lots, { q: "stanless worktabel" });
    expect(typoMatch.items.some((i) => i.id === "RV-3001")).toBe(true);

    // Bahasa Malaysia synonyms ("peti sejuk" -> chillers, "perangkap minyak" -> grease trap)
    const petiSejuk = executeReferenceSearch(refs, { q: "peti sejuk" });
    expect(petiSejuk.total).toBeGreaterThanOrEqual(3);

    const grease = executeReferenceSearch(refs, { q: "perangkap minyak" });
    expect(grease.items[0]?.id).toBe("REF-903");
  });

  it("2. Space-to-Kit Optimizer parses venue brief, respects budget & computes lorry + ESG", async () => {
    const [lots, refs] = await Promise.all([
      marketplaceRepo.listPublishedListings(),
      marketplaceRepo.listReferenceCatalog(),
    ]);

    const cafeKit = generateSpaceToKitPlan(
      "Opening a 40-seat specialty café in Bangsar, budget RM 18,000",
      lots,
      refs,
    );
    expect(cafeKit.parsed.archetype).toBe("specialty-cafe");
    expect(cafeKit.parsed.capacityCount).toBe(40);
    expect(cafeKit.parsed.budgetMyr).toBe(18000);
    expect(cafeKit.items.length).toBeGreaterThanOrEqual(4);
    expect(cafeKit.withinBudget).toBe(true);
    expect(cafeKit.estimatedAvoidedCo2eKg).toBeGreaterThan(200);
    expect(cafeKit.lorry.estimatedVolumeM3).toBeGreaterThan(0);

    const penangWh = generateSpaceToKitPlan(
      "Warehouse bay racking in Penang under RM 9k",
      lots,
      refs,
    );
    expect(penangWh.parsed.archetype).toBe("warehouse-store");
    expect(penangWh.parsed.region).toBe("penang-northern");
    expect(penangWh.parsed.budgetMyr).toBe(9000);
  });

  it("3. 3D Doorway/Lift Fit & Volumetric Malaysian Lorry Bin-Packing compute real clearances", () => {
    // 150x60x85 cm stainless table through a 90 cm Malaysian shophouse door + 120x200 lift
    const fitTable = evaluateAccessFit(
      { widthCm: 150, depthCm: 60, heightCm: 85 },
      90,
      120,
      200,
      false,
    );
    expect(fitTable.status).toBe("fits-assembled");
    expect(fitTable.doorMarginCm).toBe(30);

    // Oversized 840x100x300 cm pallet rack through a 90 cm doorway -> requires dismantling
    const fitRack = evaluateAccessFit(
      { widthCm: 840, depthCm: 100, heightCm: 300 },
      90,
      120,
      200,
      true,
    );
    expect(fitRack.status).toBe("fits-dismantled");

    // Volumetric lorry escalation
    const small = computeLorryPacking([{ volumeM3Each: 0.4, weightKgEach: 30, quantity: 3 }]);
    expect(small.vehicleClass).toBe("Commercial Van");

    const large = computeLorryPacking([{ volumeM3Each: 1.5, weightKgEach: 120, quantity: 8 }]);
    expect(large.vehicleClass).toBe("3-Tonne Lorry");
  });

  it("4. Valuation, Scope-3 Carbon & Tamper-Evident DPP Fingerprint react to mutations", async () => {
    const lot = (await marketplaceRepo.getPublishedListingBySlug(
      "stainless-steel-worktables-with-undershelf-150cm",
    ))!;

    const intel = computeAssetIntelligence(lot);
    expect(intel.illustrativeNewRetailMyr).toBeGreaterThan(lot.askingPriceMyr);
    expect(intel.avoidedCo2eKg).toBeGreaterThan(400);

    const hashA = computePassportIntegrityFingerprint(lot);
    const hashB = computePassportIntegrityFingerprint({ ...lot, askingPriceMyr: lot.askingPriceMyr + 1 });
    expect(hashA).toMatch(/^DPP-RV-3001-[A-F0-9]{16}$/);
    expect(hashA).not.toBe(hashB);
  });

  it("5. Messy Malaysian WhatsApp NLP parser extracts multi-asset clearance lots", () => {
    const raw =
      "Kedai tutup Shah Alam urgent!\n20 bentwood chairs RM 75 each light scuffing\n2 stainless worktable 150x60x85cm RM 780 slight scratch on top";
    const parsed = parseMessySellerText(raw);
    expect(parsed.detectedArea).toBe("Shah Alam, Selangor");
    expect(parsed.detectedUrgent).toBe(true);
    expect(parsed.items.length).toBe(2);
    expect(parsed.items[0]!.quantity).toBe(20);
    expect(parsed.items[0]!.askingPriceMyr).toBe(1500);
    expect(parsed.items[1]!.widthCm).toBe("150");
    expect(parsed.items[1]!.depthCm).toBe("60");
    expect(parsed.items[1]!.heightCm).toBe("85");
  });

  it("6. Yes Sales Sourcing Playbook computes RM/hr economics and regional Malaysian queries", async () => {
    const [inquiries, partners] = await Promise.all([
      operationsRepo.listInquiries(),
      operationsRepo.listPartners(),
    ]);
    const pb = buildYesSalesPlaybook(
      {
        ...inquiries[0]!,
        region: "penang-northern",
        budgetMaxMyr: 8000,
        message: "Need 4-door stainless chiller and 2 worktables in George Town",
      },
      partners,
    );
    expect(pb.grokPrompt).toContain("Penang");
    expect(pb.googleMudahQuery).toContain("site:mudah.my");
    expect(pb.recommendedDealers[0]!.id).toBe("P-206"); // Penang regional dealer ranked #1
    expect(pb.unitEconomics.rmPerHourQuick).toBeGreaterThan(0);
    expect(pb.unitEconomics.rmPerHourManaged).toBeGreaterThan(0);
  });
});
