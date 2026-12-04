/**
 * ReValue / Yes Sales — shared domain model.
 *
 * These types describe one coherent data architecture used by both interfaces:
 *  - PRIVATE operational records (Seller, Asset, AssetEvidence, Buyer, Deal, ...) live only in
 *    server modules (`src/server/**`) and, later, in an access-controlled PostgreSQL database.
 *  - PUBLIC projections (PublicListing, PublicCollection) are whitelisted views of approved
 *    information. Only these may cross into client components.
 *
 * Every demonstration record carries `isDemo: true`.
 */

export type ID = string;
export type ISODate = string; // e.g. "2026-11-28"

/* -------------------------------------------------------------------------- */
/* Shared vocabularies                                                         */
/* -------------------------------------------------------------------------- */

export type CategoryId = "restaurant-cafe" | "commercial-furniture" | "stainless-steel" | "storage-shelving";

/** Nationwide 10-sector B2B taxonomy for ReValue Malaysia. */
export type SectorId =
  | "fb-cafe"
  | "kitchen-cold-chain"
  | "office-workspace"
  | "retail-minimart"
  | "warehouse-logistics"
  | "hospitality-hotel"
  | "industrial-workshop"
  | "clinic-salon"
  | "smallwares-fixtures"
  | "spare-parts";

export type MalaysiaRegion =
  | "klang-valley"
  | "penang-northern"
  | "johor-southern"
  | "east-coast"
  | "sabah-sarawak";

export type CatalogTier = "ready-lot" | "on-demand-reference";

/** Seller-reported condition scale. Never presented as independent assessment. */
export type ReportedCondition = "excellent" | "good" | "fair" | "needs-attention";

export type AvailabilityStatus =
  /** Seller has reported the item available; ReValue has not re-confirmed recently. */
  | "reported-available"
  /** Availability must be re-confirmed with the seller before any commitment. */
  | "awaiting-confirmation";

export type SellerAuthorizationStatus =
  | "not-requested"
  | "requested"
  | "authorized"
  /** Fictional seller used only in the demonstration dataset. */
  | "demo-fictional";

export type OwnershipReviewStatus = "not-started" | "pending" | "reviewed" | "concerns-raised";

export type PhotoEvidenceStatus =
  /** Images illustrate the type of equipment only; they are not photographs of the item. */
  | "illustrative-only"
  | "seller-photos-received"
  | "seller-photos-reviewed";

export type InspectionStatus = "not-arranged" | "requested" | "scheduled" | "independently-inspected";

export type ListingStatus = "draft" | "in-review" | "approved" | "published" | "withdrawn";

export type Responsibility = "buyer" | "seller" | "by-agreement" | "qualified-provider" | "not-applicable" | "unknown";

export type Area =
  | "Bangsar, Kuala Lumpur"
  | "Kepong, Kuala Lumpur"
  | "Shah Alam, Selangor"
  | "Cyberjaya, Selangor"
  | "Klang, Selangor"
  | "Ampang, Selangor";

/** A value that may be genuinely unknown. Unknown is displayed as "Unknown", never invented. */
export type Maybe<T> = T | null;

export interface Dimensions {
  /** centimetres */
  widthCm: Maybe<number>;
  depthCm: Maybe<number>;
  heightCm: Maybe<number>;
  /** Optional per-unit weight in kilograms, if reported. */
  weightKg?: Maybe<number>;
  note?: string;
}

export interface Specification {
  label: string;
  value: Maybe<string>;
}

export interface FulfilmentRequirements {
  collection: string;
  collectionResponsibility: Responsibility;
  dismantling: string;
  dismantlingResponsibility: Responsibility;
  inspection: string;
  deliveryResponsibility: Responsibility;
  installationResponsibility: Responsibility;
  accessNotes?: string;
}

export interface UpdateEvent {
  date: ISODate;
  label: string;
  /** Who/what produced the change — never a private name on public surfaces. */
  source: "seller-report" | "revalue-review" | "inspection" | "system";
}

/* -------------------------------------------------------------------------- */
/* PRIVATE operational records                                                 */
/* -------------------------------------------------------------------------- */

export interface Seller {
  id: ID;
  isDemo: true;
  businessName: string;
  businessType: string;
  area: Area;
  contactName: string;
  /** PRIVATE — never exposed publicly. */
  contactEmail: Maybe<string>;
  contactPhone: Maybe<string>;
  reasonForSale: string;
  authorization: SellerAuthorizationStatus;
  ownershipReview: OwnershipReviewStatus;
  preferredRoute: "quick-recovery" | "maximum-recovery" | "undecided";
  clearanceDeadline: Maybe<ISODate>;
  notes: string;
  createdAt: ISODate;
}

export interface AssetEvidence {
  id: ID;
  assetId: ID;
  kind: "ownership-document" | "seller-photo" | "inspection-report" | "invoice" | "illustrative-image";
  /** PRIVATE — storage reference, never a public URL in production. */
  reference: string;
  status: "received" | "reviewed" | "rejected";
  reviewedAt: Maybe<ISODate>;
  isPublic: boolean;
  summary: string;
}

export interface InspectionRecord {
  inspectedOn: ISODate;
  /** Partner record ID — the partner is a fictional demonstration provider. */
  partnerId: ID;
  summary: string;
}

export interface GalleryImage {
  /** Path under /public, or null when only a placeholder drawing is available. */
  src: Maybe<string>;
  width: number;
  height: number;
  alt: string;
  kind: "illustrative-photo" | "detail-photo" | "placeholder";
  /** Drawing used when `src` is null. */
  drawing?: DrawingKind;
}

export type DrawingKind =
  | "chair"
  | "stool"
  | "table-round"
  | "table-rect"
  | "banquette"
  | "sofa"
  | "counter"
  | "desk"
  | "worktable"
  | "sink"
  | "shelf-wall"
  | "trolley"
  | "cabinet"
  | "rack"
  | "pallet-rack"
  | "dunnage"
  | "gondola";

export interface Asset {
  id: ID; // e.g. RV-1001 — also the public Asset Passport ID
  isDemo: true;
  slug: string;
  sellerId: ID;
  category: CategoryId;
  title: string;
  subtitle: string;
  manufacturer: Maybe<string>;
  model: Maybe<string>;
  material: Maybe<string>;
  quantity: number;
  unitLabel: string; // "chairs", "tables", "units"
  /** Asking price for the full quantity as listed (MYR). */
  askingPriceMyr: number;
  /** Seller's indicative per-unit price, if they have offered units separately. */
  unitPriceMyr: Maybe<number>;
  /** PRIVATE — seller's minimum acceptable proceeds. Never public. */
  sellerMinimumMyr: Maybe<number>;
  priceBasis: "per-lot" | "per-unit";
  area: Area;
  condition: ReportedCondition;
  conditionNotes: string;
  knownDefects: string[];
  description: string;
  specifications: Specification[];
  dimensions: Dimensions;
  fulfilment: FulfilmentRequirements;
  availability: AvailabilityStatus;
  clearanceDeadline: Maybe<ISODate>;
  photoEvidence: PhotoEvidenceStatus;
  inspection: InspectionStatus;
  inspectionRecord: Maybe<InspectionRecord>;
  images: GalleryImage[];
  drawing: DrawingKind;
  tags: string[];
  collectionId: Maybe<ID>;
  listingStatus: ListingStatus;
  history: UpdateEvent[];
  updatedAt: ISODate;
  /** PRIVATE internal notes. */
  internalNotes: string;
}

export interface Listing {
  id: ID;
  isDemo: true;
  assetId: ID;
  slug: string;
  askingPriceMyr: number;
  status: ListingStatus;
  featuredRank: Maybe<number>;
  approvedBy: Maybe<string>;
  approvedAt: Maybe<ISODate>;
  publishedAt: Maybe<ISODate>;
  updatedAt: ISODate;
}

export interface ClearanceProject {
  id: ID;
  isDemo: true;
  slug: string;
  sellerId: ID;
  title: string;
  summary: string;
  story: string;
  area: Area;
  assetIds: ID[];
  /** Package asking price if the whole collection is taken together. */
  packagePriceMyr: Maybe<number>;
  clearanceDeadline: Maybe<ISODate>;
  heroImage: GalleryImage;
  status: ListingStatus;
  updatedAt: ISODate;
}

/* Remaining private entities — implemented fully in Sprint C (Yes Sales). */

export interface Buyer {
  id: ID;
  isDemo: true;
  businessName: string;
  buyerType: "dealer" | "end-buyer" | "reseller";
  area: Area | string;
  contactName: string;
  contactEmail: Maybe<string>;
  categories: CategoryId[];
  notes: string;
  createdAt: ISODate;
}

export interface PurchaseRequirement {
  id: ID;
  isDemo: true;
  buyerId: ID;
  category: CategoryId;
  description: string;
  keywords: string[];
  quantityMin: number;
  budgetMaxMyr: Maybe<number>;
  preferredAreas: string[];
  acceptableConditions: ReportedCondition[];
  requiredBy: Maybe<ISODate>;
  canCollect: boolean;
  status: "open" | "matched" | "fulfilled" | "closed";
  createdAt: ISODate;
}

export interface Partner {
  id: ID;
  isDemo: true;
  name: string;
  kind: "dealer" | "transport" | "inspector" | "technician";
  coverage: string[];
  capabilities: string[];
  notes: string;
}

export interface Match {
  id: ID;
  requirementId: ID;
  assetId: ID;
  score: number;
  reasons: { criterion: string; points: number; detail: string }[];
  status: "proposed" | "shortlisted" | "rejected" | "introduced";
}

export interface Inquiry {
  id: ID;
  isDemo: boolean;
  kind: "quotation" | "inspection" | "collection-interest" | "on-demand-sourcing" | "quote-basket" | "general";
  assetId: Maybe<ID>;
  referenceId?: Maybe<ID>;
  collectionId: Maybe<ID>;
  sector?: Maybe<SectorId>;
  region?: Maybe<MalaysiaRegion>;
  budgetMaxMyr?: Maybe<number>;
  basketItems?: {
    id: string;
    tier: CatalogTier;
    title: string;
    quantity: number;
    indicativeMyr: Maybe<number>;
  }[];
  name: string;
  businessName: string;
  email: string;
  phone: string;
  preferredContact: "email" | "phone" | "whatsapp";
  quantity: Maybe<number>;
  message: string;
  status:
    | "submitted"
    | "sourcing-hunt"
    | "options-found"
    | "review"
    | "inspection"
    | "offer"
    | "collection"
    | "completed"
    | "closed";
  assignedDealId?: Maybe<ID>;
  sourcingNotes?: string;
  createdAt: string; // ISO timestamp
}

export type DealStage = "lead" | "qualified" | "inspection" | "offer" | "agreed" | "collection" | "completed" | "lost";

export interface Deal {
  id: ID;
  isDemo: true;
  title: string;
  assetIds: ID[];
  buyerId: Maybe<ID>;
  sellerId: ID;
  route: "dealer-referral" | "managed-resale" | "sourcing";
  stage: DealStage;
  grossValueMyr: Maybe<number>;
  feeRate: Maybe<number>;
  updatedAt: ISODate;
}

export interface Quotation {
  id: ID;
  dealId: ID;
  amountMyr: number;
  validUntil: ISODate;
  status: "draft" | "awaiting-approval" | "approved" | "sent" | "expired";
}

export interface CommunicationDraft {
  id: ID;
  recipientType: "buyer" | "seller" | "partner";
  recipientId: ID;
  channel: "email" | "whatsapp" | "phone-script";
  subject: string;
  body: string;
  status: "draft" | "awaiting-approval" | "approved" | "sent-manually" | "discarded";
  generatedBy: "template" | "simulated-ai" | "human";
}

export interface Approval {
  id: ID;
  subjectType: "communication" | "quotation" | "publishing" | "commitment" | "payment";
  subjectId: ID;
  requestedAt: string;
  decision: "pending" | "approved" | "rejected";
  decidedBy: Maybe<string>;
  rationale: Maybe<string>;
}

export interface Transaction {
  id: ID;
  dealId: ID;
  grossValueMyr: number;
  completedOn: ISODate;
  isDemo: true;
}

export interface Expense {
  id: ID;
  dealId: Maybe<ID>;
  description: string;
  amountMyr: number;
  incurredOn: ISODate;
}

export interface Commission {
  id: ID;
  dealId: ID;
  rate: number;
  amountMyr: number;
  status: "illustrative" | "agreed" | "invoiced" | "collected";
}

export interface ResearchRecord {
  id: ID;
  source: "chatgpt" | "gemini" | "grok" | "manual";
  recordType: "buyer" | "seller" | "dealer" | "opportunity";
  name: string;
  sourceUrl: Maybe<string>;
  checkedOn: Maybe<ISODate>;
  verification: "unverified" | "verified" | "rejected";
  raw: Record<string, string>;
}

export interface AuditEvent {
  id: ID;
  at: string;
  actor: string;
  action: string;
  subjectType: string;
  subjectId: ID;
  detail: string;
}

/** Blind Multi-Dealer Reverse-Bid Room (anti-circumvention sourcing liquidity engine). */
export interface DealerBid {
  id: ID;
  bidRoomId: ID;
  dealerName: string;
  dealerArea: string;
  wholesalePriceMyr: number;
  turnaroundDays: number;
  includesTransport: boolean;
  conditionClaim: ReportedCondition;
  notes: string;
  submittedAt: string;
}

export interface BidRoom {
  id: ID; // e.g. BID-401
  isDemo: true;
  inquiryId: Maybe<ID>;
  title: string;
  sector: SectorId;
  targetRegion: MalaysiaRegion;
  targetQuantity: number;
  buyerBudgetMyr: Maybe<number>;
  /** Strictly anonymized specification shown to dealers — buyer identity is NEVER exposed. */
  anonymizedSpec: string;
  status: "open" | "awarded" | "closed";
  awardedBidId: Maybe<ID>;
  bids: DealerBid[];
  createdAt: string;
}

/* -------------------------------------------------------------------------- */
/* PUBLIC projections                                                          */
/* -------------------------------------------------------------------------- */

/** Public Asset Passport — only factual status labels backed by evidence. */
export interface PublicPassport {
  assetId: ID;
  sellerAuthorization: SellerAuthorizationStatus;
  ownershipReview: OwnershipReviewStatus;
  photoEvidence: PhotoEvidenceStatus;
  inspection: InspectionStatus;
  inspectionSummary: Maybe<{ inspectedOn: ISODate; summary: string; providerLabel: string }>;
  availability: AvailabilityStatus;
  history: UpdateEvent[];
}

export interface PublicListing {
  id: ID;
  isDemo: true;
  slug: string;
  category: CategoryId;
  title: string;
  subtitle: string;
  manufacturer: Maybe<string>;
  model: Maybe<string>;
  material: Maybe<string>;
  quantity: number;
  unitLabel: string;
  askingPriceMyr: number;
  unitPriceMyr: Maybe<number>;
  priceBasis: "per-lot" | "per-unit";
  area: Area;
  condition: ReportedCondition;
  conditionNotes: string;
  knownDefects: string[];
  description: string;
  specifications: Specification[];
  dimensions: Dimensions;
  fulfilment: FulfilmentRequirements;
  availability: AvailabilityStatus;
  clearanceDeadline: Maybe<ISODate>;
  images: GalleryImage[];
  drawing: DrawingKind;
  tags: string[];
  collection: Maybe<{ id: ID; slug: string; title: string }>;
  passport: PublicPassport;
  updatedAt: ISODate;
}

/** Lightweight listing summary for client-side trays (saved, compare, recently viewed). */
export type ListingSummary = Pick<
  PublicListing,
  | "id"
  | "slug"
  | "title"
  | "category"
  | "askingPriceMyr"
  | "priceBasis"
  | "unitPriceMyr"
  | "quantity"
  | "unitLabel"
  | "area"
  | "condition"
  | "availability"
  | "dimensions"
  | "fulfilment"
  | "drawing"
> & { image: GalleryImage };

export interface PublicCollection {
  id: ID;
  isDemo: true;
  slug: string;
  title: string;
  summary: string;
  story: string;
  area: Area;
  packagePriceMyr: Maybe<number>;
  itemsTotalMyr: number;
  clearanceDeadline: Maybe<ISODate>;
  heroImage: GalleryImage;
  listings: PublicListing[];
  updatedAt: ISODate;
}

/**
 * Tier 2 — Malaysia-Wide On-Demand Sourcing Catalog Reference item.
 * Transparently badged as `Sourced on Request · Indicative Reference` — never presented
 * as owned or inspected stock. Captures real buyer demand for Yes Sales to source.
 */
export interface SourcingReferenceItem {
  id: ID; // e.g. REF-101
  isDemo: true;
  tier: "on-demand-reference";
  slug: string;
  sector: SectorId;
  title: string;
  subtitle: string;
  unitLabel: string;
  indicativeMinMyr: number;
  indicativeMaxMyr: number;
  typicalTurnaround: string; // e.g. "24–72h sourcing search"
  coverageRegions: MalaysiaRegion[];
  typicalSpecs: { label: string; value: string }[];
  sourcingNotes: string;
  requiresSpecialistCheck: boolean;
  image: GalleryImage;
  drawing: DrawingKind;
  tags: string[];
}

