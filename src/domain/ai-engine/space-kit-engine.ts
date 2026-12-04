import type { MalaysiaRegion, PublicListing, SectorId, SourcingReferenceItem } from "@/domain/types";
import { computeLorryPacking, estimateListingVolumeAndWeight, type LorryRecommendation } from "./spatial-logistics";

/**
 * ReValue Space-to-Kit Configurator (Natural-Language Venue Brief → Constrained Multi-Asset BOM).
 * Parses English, Bahasa Malaysia & Manglish opening briefs and runs a budget-constrained
 * optimizer across BOTH Tier 1 Ready Lots and Tier 2 Malaysia On-Demand References.
 */

export type VenueArchetype =
  | "specialty-cafe"
  | "restaurant-kitchen"
  | "office-studio"
  | "minimart-retail"
  | "warehouse-store"
  | "salon-clinic"
  | "general-commercial";

export interface ParsedVenueBrief {
  rawPrompt: string;
  archetype: VenueArchetype;
  archetypeLabel: string;
  capacityCount: number;
  capacityUnit: string;
  budgetMyr: number;
  region: MalaysiaRegion;
  detectedKeywords: string[];
}

export interface KitLineItem {
  id: string;
  tier: "ready-lot" | "on-demand-reference";
  title: string;
  subtitle: string;
  sector: SectorId;
  recommendedQty: number;
  unitLabel: string;
  estimatedLineMyr: number;
  illustrativeNewRetailMyr: number;
  whyIncluded: string;
  slug?: string;
}

export interface GeneratedKitPlan {
  parsed: ParsedVenueBrief;
  items: KitLineItem[];
  totalEstimatedMyr: number;
  totalNewRetailMyr: number;
  estimatedCapexSavedMyr: number;
  savingsPct: number;
  withinBudget: boolean;
  lorry: LorryRecommendation;
  estimatedAvoidedCo2eKg: number;
  engineLabel: "Local Constraint & Space-to-Kit Optimizer (Zero API Dependency)";
}

function detectRegion(lower: string): MalaysiaRegion {
  if (/penang|georgetown|butterworth|ipoh|perak|kedah|alor setar|utara/.test(lower)) {
    return "penang-northern";
  }
  if (/johor|jb|iskandar|melaka|seremban|selatan/.test(lower)) {
    return "johor-southern";
  }
  if (/kuantan|pahang|terengganu|kelantan|kota bharu|east coast/.test(lower)) {
    return "east-coast";
  }
  if (/sabah|sarawak|kota kinabalu|kuching|miri|sibu|borneo/.test(lower)) {
    return "sabah-sarawak";
  }
  return "klang-valley";
}

function detectBudget(lower: string): number {
  // Match "RM 18,000", "rm18k", "budget 12000", "under 8k"
  const kMatch = lower.match(/(?:rm\s*|budget\s*|under\s*)(\d+(?:\.\d+)?)\s*k\b/);
  if (kMatch?.[1]) return Math.round(Number(kMatch[1]) * 1000);
  const fullMatch = lower.match(/(?:rm\s*|budget\s*|under\s*)(\d{1,3}(?:,\d{3})+|\d{3,6})\b/);
  if (fullMatch?.[1]) return Math.round(Number(fullMatch[1].replace(/,/g, "")));
  return 15000;
}

function detectCapacity(lower: string): number {
  const m = lower.match(/(\d{1,3})[\s-]*(?:seat|seater|pax|people|person|staff|desk|kerusi|bay|station)/);
  if (m?.[1]) return Math.max(4, Math.min(250, Number(m[1])));
  return 30;
}

export function parseVenueBrief(prompt: string): ParsedVenueBrief {
  const lower = prompt.toLowerCase();
  const region = detectRegion(lower);
  const budgetMyr = detectBudget(lower);
  const capacityCount = detectCapacity(lower);

  let archetype: VenueArchetype = "general-commercial";
  let archetypeLabel = "Custom Commercial Fit-Out";
  let capacityUnit = "capacity";

  if (/caf[eé]|kopi|coffee|bakery|patisserie|kafe|espresso/.test(lower)) {
    archetype = "specialty-cafe";
    archetypeLabel = "Specialty Café / Bakery";
    capacityUnit = "seats";
  } else if (/restaurant|restoran|kitchen|dapur|catering|bistro|f&b|makan/.test(lower)) {
    archetype = "restaurant-kitchen";
    archetypeLabel = "Restaurant & Central Kitchen";
    capacityUnit = "seats";
  } else if (/office|pejabat|coworking|studio|startup|agency|workspace|desk/.test(lower)) {
    archetype = "office-studio";
    archetypeLabel = "Office & Co-Working Space";
    capacityUnit = "staff";
  } else if (/minimart|mini-mart|grocer|supermarket|retail|kedai runcit|shop/.test(lower)) {
    archetype = "minimart-retail";
    archetypeLabel = "Retail Store / Mini-Mart";
    capacityUnit = "bays";
  } else if (/warehouse|gudang|storeroom|logistics|racking|pallet|factory|workshop|bengkel/.test(lower)) {
    archetype = "warehouse-store";
    archetypeLabel = "Warehouse & Light Industrial";
    capacityUnit = "bays";
  } else if (/salon|barber|clinic|klinik|dental|spa|physio/.test(lower)) {
    archetype = "salon-clinic";
    archetypeLabel = "Clinic / Salon / Service Outlet";
    capacityUnit = "stations";
  }

  const detectedKeywords = lower
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3)
    .slice(0, 12);

  return {
    rawPrompt: prompt.trim(),
    archetype,
    archetypeLabel,
    capacityCount,
    capacityUnit,
    budgetMyr,
    region,
    detectedKeywords,
  };
}

/**
 * Generates a budget-aware multi-asset BOM mixing Tier 1 Ready Lots and Tier 2 Malaysia
 * On-Demand References, plus volumetric lorry packing & Scope-3 carbon savings.
 */
export function generateSpaceToKitPlan(
  prompt: string,
  readyLots: PublicListing[],
  references: SourcingReferenceItem[],
): GeneratedKitPlan {
  const parsed = parseVenueBrief(prompt);
  const byLot = new Map(readyLots.map((l) => [l.id, l]));
  const byRef = new Map(references.map((r) => [r.id, r]));

  const desiredSpecs: {
    id: string;
    tier: "ready-lot" | "on-demand-reference";
    qty: number;
    why: string;
    priority: number;
  }[] = [];

  switch (parsed.archetype) {
    case "specialty-cafe":
      desiredSpecs.push(
        { id: "RV-1001", tier: "ready-lot", qty: 1, why: `Core seating lot for ~${parsed.capacityCount} café seats`, priority: 1 },
        { id: "RV-1002", tier: "ready-lot", qty: 1, why: "Marble bistro tables matching front-of-house aesthetic", priority: 2 },
        { id: "RV-1006", tier: "ready-lot", qty: 1, why: "Non-electrical oak service counter with stone top", priority: 3 },
        { id: "RV-3001", tier: "ready-lot", qty: 1, why: "Inspected stainless prep worktables for back-of-house", priority: 4 },
        { id: "REF-202", tier: "on-demand-reference", qty: 1, why: "Undercounter stainless prep chiller (sourced on demand)", priority: 5 },
        { id: "REF-903", tier: "on-demand-reference", qty: 1, why: "Council-required under-sink stainless grease trap", priority: 6 },
        { id: "REF-101", tier: "on-demand-reference", qty: 1, why: "2-group commercial espresso machine via specialist dealer", priority: 7 },
        { id: "REF-103", tier: "on-demand-reference", qty: 1, why: "Commercial POS stand, printer & cash drawer", priority: 8 },
      );
      break;
    case "restaurant-kitchen":
      desiredSpecs.push(
        { id: "RV-2001", tier: "ready-lot", qty: 1, why: "10 solid oak 4-seater dining tables (40 seats)", priority: 1 },
        { id: "RV-2002", tier: "ready-lot", qty: 1, why: "30 upholstered dining chairs matching oak tables", priority: 2 },
        { id: "RV-3001", tier: "ready-lot", qty: 1, why: "4 inspected stainless prep worktables", priority: 3 },
        { id: "RV-3002", tier: "ready-lot", qty: 1, why: "Double-bowl commercial sink with drainboard", priority: 4 },
        { id: "REF-201", tier: "on-demand-reference", qty: 1, why: "4-door stainless commercial upright chiller", priority: 5 },
        { id: "REF-901", tier: "on-demand-reference", qty: 2, why: "12× Gastronorm stainless prep pans & lids", priority: 6 },
        { id: "REF-903", tier: "on-demand-reference", qty: 1, why: "Stainless grease trap for commercial kitchen drainage", priority: 7 },
        { id: "RV-3005", tier: "ready-lot", qty: 1, why: "5 three-tier stainless service trolleys", priority: 8 },
      );
      break;
    case "office-studio":
      desiredSpecs.push(
        { id: "RV-2006", tier: "ready-lot", qty: 1, why: "8-position open-plan benching workstation cluster", priority: 1 },
        { id: "RV-2004", tier: "ready-lot", qty: 1, why: "240 cm meeting room table with 8 mesh chairs", priority: 2 },
        { id: "REF-301", tier: "on-demand-reference", qty: Math.min(20, Math.max(6, Math.round(parsed.capacityCount / 2))), why: "Additional ergonomic mesh task chairs", priority: 3 },
        { id: "RV-4005", tier: "ready-lot", qty: 1, why: "Mobile steel shelving on lockable castors", priority: 4 },
        { id: "REF-303", tier: "on-demand-reference", qty: 3, why: "Lockable 2-door steel office filing cabinets", priority: 5 },
        { id: "RV-2005", tier: "ready-lot", qty: 1, why: "3-section modular reception lounge sofa", priority: 6 },
      );
      break;
    case "minimart-retail":
      desiredSpecs.push(
        { id: "RV-4006", tier: "ready-lot", qty: 1, why: "4 bays double-sided retail gondola shelving", priority: 1 },
        { id: "REF-402", tier: "on-demand-reference", qty: 1, why: "Supermarket checkout counter with bagging well", priority: 2 },
        { id: "REF-403", tier: "on-demand-reference", qty: 1, why: "2-door / 3-door glass showcase beverage chiller", priority: 3 },
        { id: "REF-401", tier: "on-demand-reference", qty: 1, why: "Open multideck chilled display for grab-and-go", priority: 4 },
        { id: "REF-103", tier: "on-demand-reference", qty: 1, why: "Commercial POS stand, printer & cash drawer", priority: 5 },
        { id: "RV-4002", tier: "ready-lot", qty: 1, why: "Back-of-house boltless steel stockroom racks", priority: 6 },
      );
      break;
    case "warehouse-store":
      desiredSpecs.push(
        { id: "RV-4003", tier: "ready-lot", qty: 1, why: "3 bays heavy-duty selective pallet racking (inspected)", priority: 1 },
        { id: "RV-4002", tier: "ready-lot", qty: 1, why: "12 boltless steel stockroom racks", priority: 2 },
        { id: "RV-4004", tier: "ready-lot", qty: 1, why: "16 ventilated aluminium floor dunnage racks", priority: 3 },
        { id: "REF-501", tier: "on-demand-reference", qty: 2, why: "2.5-tonne hydraulic hand pallet jacks", priority: 4 },
        { id: "REF-502", tier: "on-demand-reference", qty: 20, why: "HDPE heavy-duty plastic pallets", priority: 5 },
        { id: "REF-701", tier: "on-demand-reference", qty: 1, why: "Heavy-duty steel packing & dispatch workbench", priority: 6 },
      );
      break;
    case "salon-clinic":
      desiredSpecs.push(
        { id: "REF-802", tier: "on-demand-reference", qty: 1, why: "Reception desk & wipe-clean waiting room seating", priority: 1 },
        { id: "REF-801", tier: "on-demand-reference", qty: Math.min(8, Math.max(3, Math.round(parsed.capacityCount / 5))), why: "Hydraulic styling / service chairs", priority: 2 },
        { id: "RV-4005", tier: "ready-lot", qty: 1, why: "Mobile steel storage shelving on castors", priority: 3 },
        { id: "REF-904", tier: "on-demand-reference", qty: 1, why: "Queue stanchions & entrance menu/info stand", priority: 4 },
        { id: "REF-103", tier: "on-demand-reference", qty: 1, why: "Front-desk POS & cash drawer bundle", priority: 5 },
      );
      break;
    default:
      desiredSpecs.push(
        { id: "RV-3001", tier: "ready-lot", qty: 1, why: "Inspected stainless steel commercial worktables", priority: 1 },
        { id: "RV-4002", tier: "ready-lot", qty: 1, why: "Boltless steel commercial storage racks", priority: 2 },
        { id: "RV-1001", tier: "ready-lot", qty: 1, why: "Commercial seating lot", priority: 3 },
        { id: "REF-201", tier: "on-demand-reference", qty: 1, why: "4-door commercial chiller (on-demand)", priority: 4 },
        { id: "REF-901", tier: "on-demand-reference", qty: 1, why: "Stainless GN commercial trays", priority: 5 },
      );
  }

  // Budget-aware greedy knapsack packing (always keeps top 2 core items, then packs highest-priority items fitting budget)
  const items: KitLineItem[] = [];
  let runningTotal = 0;
  const packingInputs: { volumeM3Each: number; weightKgEach: number; quantity: number }[] = [];
  let avoidedCo2 = 0;

  for (const spec of desiredSpecs) {
    if (spec.tier === "ready-lot") {
      const lot = byLot.get(spec.id);
      if (!lot) continue;
      const lineCost = lot.askingPriceMyr * spec.qty;
      if (items.length >= 2 && runningTotal + lineCost > parsed.budgetMyr * 1.08) continue;

      runningTotal += lineCost;
      const estNew = Math.round((lineCost * 2.2) / 50) * 50;
      const vw = estimateListingVolumeAndWeight(lot);
      packingInputs.push({ volumeM3Each: vw.volumeM3, weightKgEach: vw.weightKg, quantity: spec.qty });
      avoidedCo2 += Math.round(vw.weightKg * (lot.category === "stainless-steel" ? 6.15 : 1.7));

      items.push({
        id: lot.id,
        tier: "ready-lot",
        title: lot.title,
        subtitle: lot.subtitle,
        sector: lot.category === "stainless-steel" ? "kitchen-cold-chain" : "fb-cafe",
        recommendedQty: spec.qty,
        unitLabel: `lot (${lot.quantity} ${lot.unitLabel})`,
        estimatedLineMyr: lineCost,
        illustrativeNewRetailMyr: estNew,
        whyIncluded: spec.why,
        slug: lot.slug,
      });
    } else {
      const ref = byRef.get(spec.id);
      if (!ref) continue;
      const midPrice = Math.round(((ref.indicativeMinMyr + ref.indicativeMaxMyr) / 2) / 10) * 10;
      const lineCost = midPrice * spec.qty;
      if (items.length >= 2 && runningTotal + lineCost > parsed.budgetMyr * 1.08) continue;

      runningTotal += lineCost;
      const estNew = Math.round((lineCost * 2.15) / 50) * 50;
      packingInputs.push({ volumeM3Each: 0.75, weightKgEach: 38, quantity: spec.qty });
      avoidedCo2 += Math.round(38 * spec.qty * 3.1);

      items.push({
        id: ref.id,
        tier: "on-demand-reference",
        title: ref.title,
        subtitle: ref.subtitle,
        sector: ref.sector,
        recommendedQty: spec.qty,
        unitLabel: ref.unitLabel,
        estimatedLineMyr: lineCost,
        illustrativeNewRetailMyr: estNew,
        whyIncluded: spec.why,
      });
    }
  }

  const totalNewRetailMyr = items.reduce((s, i) => s + i.illustrativeNewRetailMyr, 0);
  const estimatedCapexSavedMyr = Math.max(0, totalNewRetailMyr - runningTotal);
  const savingsPct =
    totalNewRetailMyr > 0 ? Math.round((estimatedCapexSavedMyr / totalNewRetailMyr) * 100) : 0;

  return {
    parsed,
    items,
    totalEstimatedMyr: runningTotal,
    totalNewRetailMyr,
    estimatedCapexSavedMyr,
    savingsPct,
    withinBudget: runningTotal <= parsed.budgetMyr * 1.08,
    lorry: computeLorryPacking(packingInputs),
    estimatedAvoidedCo2eKg: avoidedCo2,
    engineLabel: "Local Constraint & Space-to-Kit Optimizer (Zero API Dependency)",
  };
}
