import type {
  AvailabilityStatus,
  CategoryId,
  InspectionStatus,
  MalaysiaRegion,
  OwnershipReviewStatus,
  PhotoEvidenceStatus,
  ReportedCondition,
  Responsibility,
  SectorId,
  SellerAuthorizationStatus,
} from "./types";

export interface CategoryDefinition {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  examples: string[];
}

/** Core Ready-Lot categories (pilot authorized assets). */
export const CATEGORIES: CategoryDefinition[] = [
  {
    id: "restaurant-cafe",
    label: "Restaurant & café",
    shortLabel: "Restaurant & café",
    description: "Front-of-house seating, bistro tables, banquettes and freestanding service counters.",
    examples: ["Café chairs", "Bistro tables", "Banquettes", "Bar stools"],
  },
  {
    id: "commercial-furniture",
    label: "Commercial furniture",
    shortLabel: "Furniture",
    description: "Dining tables, upholstered seating, meeting and workspace furniture for operating businesses.",
    examples: ["Dining tables", "Meeting tables", "Lounge seating", "Workstations"],
  },
  {
    id: "stainless-steel",
    label: "Stainless steel equipment",
    shortLabel: "Stainless steel",
    description: "Non-electrical worktables, sinks, shelving, cabinets and trolleys for commercial kitchens.",
    examples: ["Worktables", "Sinks", "Wall shelves", "Trolleys"],
  },
  {
    id: "storage-shelving",
    label: "Storage & shelving",
    shortLabel: "Storage",
    description: "Wire shelving, boltless and pallet racking, dunnage and retail shelving systems.",
    examples: ["Wire shelving", "Boltless racks", "Pallet racking", "Gondolas"],
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  CategoryDefinition
>;

/** All 10 nationwide Malaysian B2B commercial sectors covered by ReValue's Two-Tier Catalog. */
export interface SectorDefinition {
  id: SectorId;
  label: string;
  shortLabel: string;
  description: string;
  typicalExamples: string[];
  /** Maps back to a core ready-lot category where applicable. */
  readyLotCategory?: CategoryId;
}

export const SECTORS: SectorDefinition[] = [
  {
    id: "fb-cafe",
    label: "F&B & Café Front-of-House",
    shortLabel: "F&B & Café",
    description: "Seating, bistro tables, banquettes, espresso stations, POS counters and display fixtures.",
    typicalExamples: ["Bentwood chairs", "Marble tables", "Espresso machines", "Cake display chillers"],
    readyLotCategory: "restaurant-cafe",
  },
  {
    id: "kitchen-cold-chain",
    label: "Commercial Kitchen & Cold Chain",
    shortLabel: "Kitchen & Cold Chain",
    description: "Stainless worktables, sinks, upright chillers, chest freezers, combi/deck ovens and exhaust hoods.",
    typicalExamples: ["Stainless worktables", "2-door chillers", "Bakery deck ovens", "Deep fryers"],
    readyLotCategory: "stainless-steel",
  },
  {
    id: "office-workspace",
    label: "Office & Co-Working Furniture",
    shortLabel: "Office & Workspace",
    description: "Benching workstations, ergonomic task chairs, boardroom sets, acoustic pods and pedestals.",
    typicalExamples: ["Benching desks", "Mesh chairs", "Meeting tables", "Phone booths"],
    readyLotCategory: "commercial-furniture",
  },
  {
    id: "retail-minimart",
    label: "Retail, Grocer & Mini-Mart",
    shortLabel: "Retail & Mini-Mart",
    description: "Double-sided gondolas, open-deck display chillers, checkout counters, shopping baskets and signage.",
    typicalExamples: ["Gondola bays", "Open chillers", "Checkout counters", "Barcode scales"],
    readyLotCategory: "storage-shelving",
  },
  {
    id: "warehouse-logistics",
    label: "Warehouse & Logistics",
    shortLabel: "Warehouse & Logistics",
    description: "Selective pallet racking, boltless racks, hand pallet jacks, plastic pallets, dunnage and reach trucks.",
    typicalExamples: ["Pallet racking", "Pallet jacks", "Dunnage racks", "Platform trolleys"],
    readyLotCategory: "storage-shelving",
  },
  {
    id: "hospitality-hotel",
    label: "Hospitality, Hotels & Banquets",
    shortLabel: "Hospitality & Hotels",
    description: "Lobby lounge sofas, banquet folding tables, stackable conference chairs, housekeeping carts and minibars.",
    typicalExamples: ["Banquet tables", "Stackable chairs", "Housekeeping trolleys", "Lobby seating"],
    readyLotCategory: "commercial-furniture",
  },
  {
    id: "industrial-workshop",
    label: "Light Industrial & Workshop",
    shortLabel: "Industrial & Workshop",
    description: "Heavy workbenches, air compressors, tool cabinets, industrial fans, generators and packaging sealers.",
    typicalExamples: ["Heavy workbenches", "Air compressors", "Tool drawers", "Band sealers"],
  },
  {
    id: "clinic-salon",
    label: "Clinic, Salon & Commercial Services",
    shortLabel: "Clinic & Salon",
    description: "Reception desks, hydraulic styling chairs, waiting-room seating, autoclave stands and storage cabinets.",
    typicalExamples: ["Salon chairs", "Reception counters", "Waiting benches", "Glass cabinets"],
  },
  {
    id: "smallwares-fixtures",
    label: "Smallwares, Trays & Commercial Essentials",
    shortLabel: "Smallwares & Essentials",
    description: "Gastronorm pans, sheet pans, bus tubs, stanchions, grease traps, menu boards and cutlery bins.",
    typicalExamples: ["GN 1/1 steel pans", "Bakery sheet trays", "Queue stanchions", "Stainless grease traps"],
  },
  {
    id: "spare-parts",
    label: "Commercial Spare Parts & Hardware",
    shortLabel: "Spare Parts",
    description: "Chiller compressors, magnetic door gaskets, heavy-duty lockable castors, thermostats and shelf clips.",
    typicalExamples: ["Chiller gaskets", "Heavy castors", "Digital thermostats", "Rack beam pins"],
  },
];

export const SECTOR_BY_ID = Object.fromEntries(SECTORS.map((s) => [s.id, s])) as Record<
  SectorId,
  SectorDefinition
>;

export const MALAYSIA_REGIONS: { id: MalaysiaRegion; label: string; hubs: string }[] = [
  { id: "klang-valley", label: "Klang Valley (KL & Selangor)", hubs: "Bangsar, Shah Alam, PJ, Kepong, Klang, Cyberjaya, Ampang" },
  { id: "penang-northern", label: "Penang & Northern", hubs: "George Town, Butterworth, Ipoh, Alor Setar" },
  { id: "johor-southern", label: "Johor & Southern", hubs: "Johor Bahru, Iskandar Puteri, Melaka, Seremban" },
  { id: "east-coast", label: "East Coast", hubs: "Kuantan, Kuala Terengganu, Kota Bharu" },
  { id: "sabah-sarawak", label: "Sabah & Sarawak", hubs: "Kota Kinabalu, Kuching, Miri, Sibu" },
];

export const REGION_LABEL = Object.fromEntries(
  MALAYSIA_REGIONS.map((r) => [r.id, r.label]),
) as Record<MalaysiaRegion, string>;

/** Retained for compatibility with pilot disclosures where referenced. */
export const ROADMAP_CATEGORIES = [
  { label: "Gas & heavy thermal machinery", note: "Sourced via qualified specialist dealers" },
  { label: "Commercial refrigeration & cold rooms", note: "Sourced via specialist refrigeration partners" },
  { label: "Forklifts & material handling", note: "Sourced via certified machinery dealers" },
  { label: "Interstate heavy rigging", note: "Coordinated with insured transport partners" },
];

export const CONDITIONS: Record<ReportedCondition, { label: string; description: string; rank: number }> = {
  excellent: { label: "Excellent", description: "Minimal signs of use. No issues reported by the seller.", rank: 4 },
  good: { label: "Good", description: "Light, visible wear consistent with use. No functional issues reported.", rank: 3 },
  fair: { label: "Fair", description: "Noticeable wear or cosmetic damage. Disclosed defects should be reviewed.", rank: 2 },
  "needs-attention": {
    label: "Needs attention",
    description: "Repair, refurbishment or specialist assessment likely required.",
    rank: 1,
  },
};

export const CONDITION_ORDER: ReportedCondition[] = ["excellent", "good", "fair", "needs-attention"];

export const AVAILABILITY: Record<AvailabilityStatus, { label: string; description: string }> = {
  "reported-available": {
    label: "Reported available",
    description: "The seller last reported this equipment as available. Availability is reconfirmed before any quotation.",
  },
  "awaiting-confirmation": {
    label: "Availability awaiting confirmation",
    description: "ReValue must reconfirm availability with the seller before any commitment is made.",
  },
};

export const SELLER_AUTHORIZATION: Record<SellerAuthorizationStatus, string> = {
  "not-requested": "Seller authorization not requested",
  requested: "Seller authorization requested",
  authorized: "Seller authorized listing",
  "demo-fictional": "Demonstration record — fictional seller",
};

export const OWNERSHIP_REVIEW: Record<OwnershipReviewStatus, string> = {
  "not-started": "Ownership review not started",
  pending: "Ownership review pending",
  reviewed: "Ownership evidence reviewed",
  "concerns-raised": "Ownership review — concerns raised",
};

export const PHOTO_EVIDENCE: Record<PhotoEvidenceStatus, string> = {
  "illustrative-only": "Illustrative images only — not photographs of this item",
  "seller-photos-received": "Seller photographs received — under review",
  "seller-photos-reviewed": "Seller photographs reviewed",
};

export const INSPECTION: Record<InspectionStatus, string> = {
  "not-arranged": "Inspection not arranged",
  requested: "Inspection requested",
  scheduled: "Inspection scheduled",
  "independently-inspected": "Independently inspected",
};

export const RESPONSIBILITY: Record<Responsibility, string> = {
  buyer: "Buyer",
  seller: "Seller",
  "by-agreement": "To be agreed between buyer and seller",
  "qualified-provider": "Qualified independent provider",
  "not-applicable": "Not applicable",
  unknown: "Unknown",
};

export const AREAS = [
  "Bangsar, Kuala Lumpur",
  "Kepong, Kuala Lumpur",
  "Shah Alam, Selangor",
  "Cyberjaya, Selangor",
  "Klang, Selangor",
  "Ampang, Selangor",
] as const;
