import type { Metadata } from "next";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { CompareViewClient } from "@/components/marketplace/CompareViewClient";

export const metadata: Metadata = {
  title: "Compare Equipment",
};

export default async function ComparePage() {
  const allListings = await marketplaceRepo.listPublishedListings();
  return <CompareViewClient allListings={allListings} />;
}
