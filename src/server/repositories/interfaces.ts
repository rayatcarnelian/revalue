import "server-only";
import type {
  Approval,
  Asset,
  AuditEvent,
  Buyer,
  CategoryId,
  Deal,
  Inquiry,
  ListingSummary,
  Partner,
  PublicCollection,
  PublicListing,
  PurchaseRequirement,
  Seller,
} from "@/domain/types";
import type { MarketplaceQuery, SearchExecutionResult } from "@/domain/search";
import type { InquiryInput, SourcingRequestInput } from "@/domain/validation";

export interface MarketplaceRepository {
  readonly adapterName: "local-demo" | "postgres-supabase";
  listPublishedListings(): Promise<PublicListing[]>;
  listFeaturedListings(limit?: number): Promise<PublicListing[]>;
  listSummariesByIds(ids: string[]): Promise<ListingSummary[]>;
  searchListings(query: MarketplaceQuery): Promise<SearchExecutionResult>;
  getPublishedListingBySlug(slug: string): Promise<PublicListing | null>;
  getRelatedListings(listing: PublicListing, limit?: number): Promise<PublicListing[]>;
  getCategoryCounts(): Promise<Record<CategoryId, number>>;
  listPublishedCollections(): Promise<PublicCollection[]>;
  getPublishedCollectionBySlug(slug: string): Promise<PublicCollection | null>;
  createInquiry(input: InquiryInput): Promise<Inquiry>;
  createSourcingRequest(input: SourcingRequestInput): Promise<{ requirementId: string; matchedCount: number }>;
}

export interface OperationsRepository {
  readonly adapterName: "local-demo" | "postgres-supabase";
  listAssets(): Promise<Asset[]>;
  listSellers(): Promise<Seller[]>;
  listBuyers(): Promise<Buyer[]>;
  listPartners(): Promise<Partner[]>;
  listRequirements(): Promise<PurchaseRequirement[]>;
  listDeals(): Promise<Deal[]>;
  listApprovals(): Promise<Approval[]>;
  listInquiries(): Promise<Inquiry[]>;
  listAuditEvents(): Promise<AuditEvent[]>;
}

/**
 * Placeholder adapter for future PostgreSQL / Supabase activation.
 * Throws a clear configuration message if invoked before server-side auth & RLS are enabled.
 */
export class UnconfiguredPostgresAdapter implements MarketplaceRepository {
  readonly adapterName = "postgres-supabase" as const;

  private fail(): never {
    throw new Error(
      "PostgreSQL/Supabase adapter is prepared in supabase/schema.sql but not activated in pre-launch local mode. Set REVALUE_DATA_ADAPTER=local-demo.",
    );
  }

  listPublishedListings(): Promise<PublicListing[]> { return this.fail(); }
  listFeaturedListings(): Promise<PublicListing[]> { return this.fail(); }
  listSummariesByIds(): Promise<ListingSummary[]> { return this.fail(); }
  searchListings(): Promise<SearchExecutionResult> { return this.fail(); }
  getPublishedListingBySlug(): Promise<PublicListing | null> { return this.fail(); }
  getRelatedListings(): Promise<PublicListing[]> { return this.fail(); }
  getCategoryCounts(): Promise<Record<CategoryId, number>> { return this.fail(); }
  listPublishedCollections(): Promise<PublicCollection[]> { return this.fail(); }
  getPublishedCollectionBySlug(): Promise<PublicCollection | null> { return this.fail(); }
  createInquiry(): Promise<Inquiry> { return this.fail(); }
  createSourcingRequest(): Promise<{ requirementId: string; matchedCount: number }> { return this.fail(); }
}
