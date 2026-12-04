import type { Metadata } from "next";
import { parseMarketplaceSearchParams } from "@/domain/search";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { MarketplaceClient } from "@/components/marketplace/MarketplaceClient";

export const metadata: Metadata = {
  title: "Marketplace",
  description:
    "Browse Ready-to-Inspect demonstration lots and Malaysia-wide On-Demand Sourcing reference items across all 10 commercial B2B sectors.",
};

export const dynamic = "force-dynamic";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await searchParams;
  const query = parseMarketplaceSearchParams(resolvedParams);

  const [readySearch, refSearch, allListings, allRefs] = await Promise.all([
    marketplaceRepo.searchListings(query),
    marketplaceRepo.searchReferenceCatalog(query),
    marketplaceRepo.listPublishedListings(),
    marketplaceRepo.listReferenceCatalog(),
  ]);

  return (
    <MarketplaceClient
      initialQuery={query}
      readyResults={readySearch.items}
      referenceResults={refSearch.items}
      allListings={allListings}
      totalReferenceCount={allRefs.length}
    />
  );
}
