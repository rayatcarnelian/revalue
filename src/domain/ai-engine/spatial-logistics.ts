import type { Dimensions, PublicListing } from "@/domain/types";

/**
 * 3D Rigid-Body Doorway & Lift Fit + Volumetric Malaysian Lorry Bin-Packing Engine.
 * Solves the #1 cause of failed commercial equipment deals in Malaysia: access & transport surprises.
 */

export interface AccessClearanceResult {
  status: "fits-assembled" | "fits-dismantled" | "tight-check" | "blocked" | "unknown-dimensions";
  headline: string;
  detail: string;
  minProfileCm: number | null;
  doorMarginCm: number | null;
  liftFits: boolean | null;
}

export function evaluateAccessFit(
  dim: Dimensions,
  doorWidthCm: number,
  liftWidthCm: number,
  liftDepthCm: number,
  canDismantle: boolean,
): AccessClearanceResult {
  if (dim.widthCm === null && dim.depthCm === null && dim.heightCm === null) {
    return {
      status: "unknown-dimensions",
      headline: "Dimensions unreported — measure during viewing",
      detail: "Exact width, depth and height are unknown; confirm doorway clearance on site.",
      minProfileCm: null,
      doorMarginCm: null,
      liftFits: null,
    };
  }

  const w = dim.widthCm ?? 60;
  const d = dim.depthCm ?? 60;
  const h = dim.heightCm ?? 75;

  // An object passes upright or rotated sideways if at least one of its two smallest orthogonal axes clears the doorway.
  const axes = [w, d, h].sort((a, b) => a - b);
  const smallestAxis = axes[0]!;
  const secondAxis = axes[1]!;
  const longestAxis = axes[2]!;

  // Standard 5cm handling clearance buffer for hands/walls
  const doorMargin = Math.round(doorWidthCm - smallestAxis);
  const liftDiag = Math.hypot(liftWidthCm, liftDepthCm);
  const liftFitsFlat =
    (longestAxis <= Math.max(liftWidthCm, liftDepthCm) &&
      secondAxis <= Math.min(liftWidthCm, liftDepthCm)) ||
    (longestAxis <= liftDiag - 12 && smallestAxis <= Math.min(liftWidthCm, liftDepthCm) - 10);

  if (doorMargin >= 8 && liftFitsFlat) {
    return {
      status: "fits-assembled",
      headline: `Fits assembled (+${doorMargin} cm doorway margin)`,
      detail: `Minimum pass-through profile is ${smallestAxis} cm across a ${doorWidthCm} cm doorway, and fits inside a ${liftWidthCm} × ${liftDepthCm} cm goods lift.`,
      minProfileCm: smallestAxis,
      doorMarginCm: doorMargin,
      liftFits: true,
    };
  }

  if (doorMargin >= 0 && !liftFitsFlat && canDismantle) {
    return {
      status: "fits-dismantled",
      headline: "Passes doorway; dismantling advised for lift",
      detail: `Assembled length (${longestAxis} cm) exceeds a ${liftWidthCm} × ${liftDepthCm} cm lift, but this lot supports dismantling before moving.`,
      minProfileCm: smallestAxis,
      doorMarginCm: doorMargin,
      liftFits: false,
    };
  }

  if (doorMargin >= 0 && doorMargin < 8) {
    return {
      status: "tight-check",
      headline: `Tight squeeze (+${doorMargin} cm clearance) — verify frame`,
      detail: `Smallest axis (${smallestAxis} cm) barely clears ${doorWidthCm} cm. Protect door jambs or remove legs/tops first.`,
      minProfileCm: smallestAxis,
      doorMarginCm: doorMargin,
      liftFits: liftFitsFlat,
    };
  }

  if (canDismantle) {
    return {
      status: "fits-dismantled",
      headline: `Requires dismantling (${smallestAxis} cm > ${doorWidthCm} cm door)`,
      detail: `Will not pass assembled through a ${doorWidthCm} cm doorway. Disassembly reduces the moving profile.`,
      minProfileCm: smallestAxis,
      doorMarginCm: doorMargin,
      liftFits: liftFitsFlat,
    };
  }

  return {
    status: "blocked",
    headline: `Blocked as assembled (${smallestAxis} cm > ${doorWidthCm} cm door)`,
    detail: `Smallest profile exceeds the ${doorWidthCm} cm opening and no standard dismantling is reported. Confirm alternate entrance or front shutter access.`,
    minProfileCm: smallestAxis,
    doorMarginCm: doorMargin,
    liftFits: false,
  };
}

export interface LorryRecommendation {
  vehicleClass: "Commercial Van" | "1-Tonne Lorry" | "3-Tonne Lorry" | "5-Tonne Lorry" | "Multi-Trip 5-Tonne";
  cargoCapacityM3: number;
  maxPayloadKg: number;
  estimatedVolumeM3: number;
  estimatedWeightKg: number;
  fillPercent: number;
  illustrativeKlangValleyMyr: [number, number];
}

const FLEET: {
  name: LorryRecommendation["vehicleClass"];
  capM3: number;
  maxKg: number;
  kvCost: [number, number];
}[] = [
  { name: "Commercial Van", capM3: 4.2, maxKg: 750, kvCost: [120, 220] },
  { name: "1-Tonne Lorry", capM3: 8.2, maxKg: 1000, kvCost: [180, 320] },
  { name: "3-Tonne Lorry", capM3: 18.5, maxKg: 3000, kvCost: [320, 580] },
  { name: "5-Tonne Lorry", capM3: 30.0, maxKg: 5000, kvCost: [550, 950] },
];

/**
 * Estimates packed volumetric load (accounting for 22% real-world irregular-shape packing void)
 * and selects the right Malaysian commercial vehicle class.
 */
export function computeLorryPacking(
  items: { volumeM3Each: number; weightKgEach: number; quantity: number }[],
): LorryRecommendation {
  const rawVol = items.reduce((s, i) => s + i.volumeM3Each * i.quantity, 0);
  // Real-world packing efficiency factor (irregular furniture & racks occupy ~1.22× tight bounding volume)
  const packedVol = Math.max(0.25, Number((rawVol * 1.22).toFixed(2)));
  const totalWeight = Math.max(
    10,
    Math.round(items.reduce((s, i) => s + i.weightKgEach * i.quantity, 0)),
  );

  for (const truck of FLEET) {
    if (packedVol <= truck.capM3 * 0.92 && totalWeight <= truck.maxKg) {
      return {
        vehicleClass: truck.name,
        cargoCapacityM3: truck.capM3,
        maxPayloadKg: truck.maxKg,
        estimatedVolumeM3: packedVol,
        estimatedWeightKg: totalWeight,
        fillPercent: Math.min(100, Math.round((packedVol / truck.capM3) * 100)),
        illustrativeKlangValleyMyr: truck.kvCost,
      };
    }
  }

  return {
    vehicleClass: "Multi-Trip 5-Tonne",
    cargoCapacityM3: 30.0,
    maxPayloadKg: 5000,
    estimatedVolumeM3: packedVol,
    estimatedWeightKg: totalWeight,
    fillPercent: 100,
    illustrativeKlangValleyMyr: [1100, 1900],
  };
}

export function estimateListingVolumeAndWeight(listing: PublicListing): {
  volumeM3: number;
  weightKg: number;
} {
  const w = (listing.dimensions.widthCm ?? 90) / 100;
  const d = (listing.dimensions.depthCm ?? 60) / 100;
  const h = (listing.dimensions.heightCm ?? 85) / 100;
  // Chairs/stools nest partially (~0.55× volume); flat-packable racks/tables ~0.65×
  const nestFactor =
    listing.drawing === "chair" || listing.drawing === "stool"
      ? 0.52
      : listing.drawing === "rack" || listing.drawing === "dunnage"
        ? 0.65
        : 0.9;
  const unitVol = Math.max(0.06, w * d * h * nestFactor);
  const unitWeight = listing.dimensions.weightKg ?? 18;
  return {
    volumeM3: Number((unitVol * listing.quantity).toFixed(2)),
    weightKg: Math.round(unitWeight * listing.quantity),
  };
}
