import type { Metadata } from "next";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { SavedViewClient } from "@/components/marketplace/SavedViewClient";

export const metadata: Metadata = {
  title: "Saved Equipment",
};

export default async function SavedPage() {
  const allListings = await marketplaceRepo.listPublishedListings();
  return <SavedViewClient allListings={allListings} />;
}
