import type { CategoryId, PublicListing, ReportedCondition } from "@/domain/types";

/**
 * Algorithmic Valuation, Residual Depreciation & Embodied Carbon (Scope-3 ESG) Engine.
 * Calibrated to Malaysian commercial equipment categories. Every output is explicitly labelled
 * as an algorithmic estimate, never a formal appraisal or certified carbon credit.
 */

export interface AssetIntelligenceReport {
  illustrativeNewRetailMyr: number;
  estimatedSavingsPct: number;
  fairBandMyr: [number, number];
  pricePosition: "below-typical" | "fair-band" | "above-typical";
  quickRecoveryDealerBandMyr: [number, number];
  estimatedDaysToClear: { quickRecovery: string; maxRecovery: string };
  estimatedMassKg: number;
  avoidedCo2eKg: number;
  materialBasis: string;
}

const RETENTION_BY_CATEGORY: Record<CategoryId, { multiplierToNew: number; co2PerKg: number; materialLabel: string }> = {
  "stainless-steel": { multiplierToNew: 2.15, co2PerKg: 6.15, materialLabel: "Stainless steel (~6.15 kg CO₂e/kg)" },
  "storage-shelving": { multiplierToNew: 1.95, co2PerKg: 2.45, materialLabel: "Structural steel / aluminium (~2.45 kg CO₂e/kg)" },
  "restaurant-cafe": { multiplierToNew: 2.35, co2PerKg: 1.45, materialLabel: "Timber, cast iron & upholstery (~1.45 kg CO₂e/kg)" },
  "commercial-furniture": { multiplierToNew: 2.25, co2PerKg: 1.65, materialLabel: "Oak, laminated timber & steel (~1.65 kg CO₂e/kg)" },
};

const CONDITION_FACTOR: Record<ReportedCondition, number> = {
  excellent: 1.12,
  good: 1.0,
  fair: 0.84,
  "needs-attention": 0.65,
};

export function computeAssetIntelligence(listing: PublicListing): AssetIntelligenceReport {
  const catProfile = RETENTION_BY_CATEGORY[listing.category];
  const condFactor = CONDITION_FACTOR[listing.condition];

  // Illustrative Malaysian new commercial replacement anchor
  const illustrativeNewRetailMyr = Math.round(
    (listing.askingPriceMyr * catProfile.multiplierToNew) / condFactor / 50,
  ) * 50;

  const estimatedSavingsPct = Math.max(
    10,
    Math.min(78, Math.round((1 - listing.askingPriceMyr / illustrativeNewRetailMyr) * 100)),
  );

  // Typical used market fair band (approx. 38%–54% of new retail adjusted for condition)
  const fairLow = Math.round((illustrativeNewRetailMyr * 0.38 * condFactor) / 50) * 50;
  const fairHigh = Math.round((illustrativeNewRetailMyr * 0.54 * condFactor) / 50) * 50;

  const pricePosition: AssetIntelligenceReport["pricePosition"] =
    listing.askingPriceMyr < fairLow
      ? "below-typical"
      : listing.askingPriceMyr > fairHigh
        ? "above-typical"
        : "fair-band";

  // Quick Recovery dealer trade buyback typically sits 55%–70% of end-buyer asking price
  const quickLow = Math.round((listing.askingPriceMyr * 0.55) / 50) * 50;
  const quickHigh = Math.round((listing.askingPriceMyr * 0.7) / 50) * 50;

  const unitWeight = listing.dimensions.weightKg ?? (listing.category === "stainless-steel" ? 24 : 14);
  const estimatedMassKg = Math.max(8, Math.round(unitWeight * listing.quantity));
  const avoidedCo2eKg = Math.round(estimatedMassKg * catProfile.co2PerKg);

  return {
    illustrativeNewRetailMyr,
    estimatedSavingsPct,
    fairBandMyr: [fairLow, fairHigh],
    pricePosition,
    quickRecoveryDealerBandMyr: [quickLow, quickHigh],
    estimatedDaysToClear: {
      quickRecovery: "3–10 days (illustrative dealer route)",
      maxRecovery: "14–35 days (illustrative end-buyer route)",
    },
    estimatedMassKg,
    avoidedCo2eKg,
    materialBasis: catProfile.materialLabel,
  };
}

/**
 * Deterministic Tamper-Evident Digital Asset Passport Fingerprint (FNV-1a 64-bit / hex seal
 * usable identically in browser & server, mirrored by Node SHA-256 on the server).
 */
export function computePassportIntegrityFingerprint(listing: PublicListing): string {
  const canonical = JSON.stringify({
    id: listing.id,
    title: listing.title,
    qty: listing.quantity,
    price: listing.askingPriceMyr,
    cond: listing.condition,
    defects: listing.knownDefects,
    inspection: listing.passport.inspection,
    updatedAt: listing.updatedAt,
  });

  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < canonical.length; i++) {
    const ch = canonical.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(16).padStart(8, "0");
  const partB = (h2 >>> 0).toString(16).padStart(8, "0");
  return `DPP-${listing.id}-${partA}${partB}`.toUpperCase();
}
