import "server-only";
import type {
  Asset,
  ClearanceProject,
  ListingSummary,
  Partner,
  PublicCollection,
  PublicListing,
  Seller,
} from "@/domain/types";

/**
 * PUBLIC PROJECTION BOUNDARY
 *
 * Only assets with `listingStatus === "published"` may be converted into a `PublicListing`.
 * Private fields — `sellerId`, `sellerMinimumMyr`, `internalNotes`, seller business name,
 * contact email/phone, and private evidence references — are intentionally omitted so they
 * can never reach client components or serialized RSC payloads.
 */
export function toPublicListing(
  asset: Asset,
  ctx: {
    sellersById: ReadonlyMap<string, Seller>;
    partnersById: ReadonlyMap<string, Partner>;
    collectionsById: ReadonlyMap<string, ClearanceProject>;
  },
): PublicListing | null {
  if (asset.listingStatus !== "published") return null;

  const seller = ctx.sellersById.get(asset.sellerId);
  const collection = asset.collectionId ? ctx.collectionsById.get(asset.collectionId) : undefined;
  const inspectionPartner = asset.inspectionRecord
    ? ctx.partnersById.get(asset.inspectionRecord.partnerId)
    : undefined;

  return {
    id: asset.id,
    isDemo: true,
    slug: asset.slug,
    category: asset.category,
    title: asset.title,
    subtitle: asset.subtitle,
    manufacturer: asset.manufacturer,
    model: asset.model,
    material: asset.material,
    quantity: asset.quantity,
    unitLabel: asset.unitLabel,
    askingPriceMyr: asset.askingPriceMyr,
    unitPriceMyr: asset.unitPriceMyr,
    priceBasis: asset.priceBasis,
    area: asset.area,
    condition: asset.condition,
    conditionNotes: asset.conditionNotes,
    knownDefects: [...asset.knownDefects],
    description: asset.description,
    specifications: asset.specifications.map((s) => ({ ...s })),
    dimensions: { ...asset.dimensions },
    fulfilment: { ...asset.fulfilment },
    availability: asset.availability,
    clearanceDeadline: asset.clearanceDeadline,
    images:
      asset.images.length > 0
        ? asset.images.map((img) => ({ ...img }))
        : [
            {
              src: null,
              width: 1200,
              height: 896,
              alt: `Placeholder illustration for ${asset.title}`,
              kind: "placeholder",
              drawing: asset.drawing,
            },
          ],
    drawing: asset.drawing,
    tags: [...asset.tags],
    collection:
      collection && collection.status === "published"
        ? { id: collection.id, slug: collection.slug, title: collection.title }
        : null,
    passport: {
      assetId: asset.id,
      sellerAuthorization: seller?.authorization ?? "not-requested",
      ownershipReview: seller?.ownershipReview ?? "not-started",
      photoEvidence: asset.photoEvidence,
      inspection: asset.inspection,
      inspectionSummary: asset.inspectionRecord
        ? {
            inspectedOn: asset.inspectionRecord.inspectedOn,
            summary: asset.inspectionRecord.summary,
            providerLabel: inspectionPartner
              ? `${inspectionPartner.name}`
              : "Independent provider (demonstration)",
          }
        : null,
      availability: asset.availability,
      history: asset.history.map((h) => ({ ...h })),
    },
    updatedAt: asset.updatedAt,
  };
}

export function toListingSummary(listing: PublicListing): ListingSummary {
  return {
    id: listing.id,
    slug: listing.slug,
    title: listing.title,
    category: listing.category,
    askingPriceMyr: listing.askingPriceMyr,
    priceBasis: listing.priceBasis,
    unitPriceMyr: listing.unitPriceMyr,
    quantity: listing.quantity,
    unitLabel: listing.unitLabel,
    area: listing.area,
    condition: listing.condition,
    availability: listing.availability,
    dimensions: listing.dimensions,
    fulfilment: listing.fulfilment,
    drawing: listing.drawing,
    image: listing.images[0]!,
  };
}

export function toPublicCollection(
  project: ClearanceProject,
  listingsById: ReadonlyMap<string, PublicListing>,
): PublicCollection | null {
  if (project.status !== "published") return null;
  const listings = project.assetIds
    .map((id) => listingsById.get(id))
    .filter((l): l is PublicListing => Boolean(l));
  if (listings.length === 0) return null;

  const itemsTotalMyr = listings.reduce((sum, item) => sum + item.askingPriceMyr, 0);
  return {
    id: project.id,
    isDemo: true,
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    story: project.story,
    area: project.area,
    packagePriceMyr: project.packagePriceMyr,
    itemsTotalMyr,
    clearanceDeadline: project.clearanceDeadline,
    heroImage: { ...project.heroImage },
    listings,
    updatedAt: project.updatedAt,
  };
}
