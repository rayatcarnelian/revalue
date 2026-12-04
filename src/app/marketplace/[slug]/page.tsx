import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { CATEGORY_BY_ID, CONDITIONS, RESPONSIBILITY } from "@/domain/vocabulary";
import { displayUnknown, formatDate, formatDimensions } from "@/domain/format";
import { ProductGallery } from "@/components/pdp/ProductGallery";
import { PdpActionsPanel } from "@/components/pdp/PdpActionsPanel";
import { PdpCommercialTools } from "@/components/pdp/PdpCommercialTools";
import { AssetPassportCard } from "@/components/pdp/AssetPassportCard";
import { ProductCard } from "@/components/marketplace/ProductCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await marketplaceRepo.getPublishedListingBySlug(slug);
  if (!listing) return { title: "Listing not found" };
  return {
    title: `${listing.title} (${listing.id})`,
    description: `${listing.subtitle} — demonstration commercial equipment listing in ${listing.area}.`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await marketplaceRepo.getPublishedListingBySlug(slug);
  if (!listing) notFound();

  const related = await marketplaceRepo.getRelatedListings(listing, 4);
  const category = CATEGORY_BY_ID[listing.category];

  const technicalSpecs = [
    { label: "Manufacturer", value: displayUnknown(listing.manufacturer) },
    { label: "Model / pattern", value: displayUnknown(listing.model) },
    { label: "Materials", value: displayUnknown(listing.material) },
    { label: "Overall dimensions (W × D × H)", value: formatDimensions(listing.dimensions) },
    {
      label: "Unit weight",
      value:
        listing.dimensions.weightKg !== undefined && listing.dimensions.weightKg !== null
          ? `${listing.dimensions.weightKg} kg (reported)`
          : "Unknown",
    },
    ...(listing.dimensions.note ? [{ label: "Dimension note", value: listing.dimensions.note }] : []),
    ...listing.specifications.map((s) => ({
      label: s.label,
      value: displayUnknown(s.value),
    })),
  ];

  const fulfilmentRows = [
    {
      label: "Collection arrangements",
      detail: listing.fulfilment.collection,
      party: RESPONSIBILITY[listing.fulfilment.collectionResponsibility],
    },
    {
      label: "Dismantling requirements",
      detail: listing.fulfilment.dismantling,
      party: RESPONSIBILITY[listing.fulfilment.dismantlingResponsibility],
    },
    {
      label: "Inspection arrangements",
      detail: listing.fulfilment.inspection,
      party: "By appointment via ReValue",
    },
    {
      label: "Delivery responsibility",
      detail: "Transport from the seller's site to the buyer's premises.",
      party: RESPONSIBILITY[listing.fulfilment.deliveryResponsibility],
    },
    {
      label: "Installation responsibility",
      detail: "Re-assembly, levelling or plumbing/racking installation at destination.",
      party: RESPONSIBILITY[listing.fulfilment.installationResponsibility],
    },
  ];

  return (
    <div className="rv-container py-6 pb-24 lg:py-10 lg:pb-16">
      {/* Breadcrumb navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/marketplace" className="hover:text-ink">
          Marketplace
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href={`/marketplace?category=${listing.category}`} className="hover:text-ink">
          {category.label}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span aria-current="page" className="font-medium text-ink">
          {listing.title}
        </span>
      </nav>

      {/* Primary 12-column Product Detail layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left 7 columns: Gallery, Description, Condition/Defects, Specs, Fulfilment, Asset Passport */}
        <div className="space-y-10 lg:col-span-7">
          <ProductGallery
            title={listing.title}
            images={listing.images}
            fallbackDrawing={listing.drawing}
          />

          {/* Overview & Description */}
          <section aria-labelledby="pdp-overview">
            <h2 id="pdp-overview" className="rv-eyebrow">
              Equipment overview
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink/90">{listing.description}</p>
            <p className="mt-3 text-xs text-muted">
              Record last updated: <strong className="text-ink">{formatDate(listing.updatedAt)}</strong>{" "}
              · Demonstration asset (fictional Klang Valley scenario).
            </p>
          </section>

          {/* Reported Condition & Known Defects */}
          <section
            aria-labelledby="pdp-condition"
            className="rounded-xl border border-line bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
              <h2 id="pdp-condition" className="font-display text-lg font-medium text-ink">
                Seller-reported condition &amp; known defects
              </h2>
              <span className="text-xs font-medium text-muted">
                Reported: {CONDITIONS[listing.condition].label}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink/90">
              {listing.conditionNotes || CONDITIONS[listing.condition].description}
            </p>

            <div className="mt-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink">
                <AlertTriangle className="h-3.5 w-3.5 text-status-pending-fg" aria-hidden="true" />
                Disclosed defects
              </h3>
              {listing.knownDefects.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink/90">
                  {listing.knownDefects.map((defect) => (
                    <li key={defect}>{defect}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">
                  No specific defects reported by the seller. Buyers should verify condition during
                  inspection.
                </p>
              )}
            </div>
          </section>

          {/* Technical Specifications & Dimensions */}
          <section aria-labelledby="pdp-specs">
            <h2 id="pdp-specs" className="font-display text-xl font-medium text-ink">
              Specifications &amp; dimensions
            </h2>
            <p className="mt-1 text-xs text-muted">
              Unverified or unreported attributes are shown explicitly as Unknown.
            </p>
            <dl className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface px-5">
              {technicalSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-1 gap-1 py-3 text-sm sm:grid-cols-12 sm:gap-4"
                >
                  <dt className="text-xs font-medium text-muted sm:col-span-5">{spec.label}</dt>
                  <dd
                    className={`sm:col-span-7 ${
                      spec.value === "Unknown" ? "italic text-muted" : "font-medium text-ink"
                    }`}
                  >
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Collection, Dismantling, Delivery & Installation Responsibilities */}
          <section aria-labelledby="pdp-fulfilment">
            <h2 id="pdp-fulfilment" className="font-display text-xl font-medium text-ink">
              Collection, dismantling &amp; responsibilities
            </h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-line bg-ivory text-xs text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Stage
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Site &amp; handling notes
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Responsible party
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {fulfilmentRows.map((row) => (
                    <tr key={row.label} className="align-top">
                      <th scope="row" className="px-4 py-3 text-xs font-semibold text-ink">
                        {row.label}
                      </th>
                      <td className="px-4 py-3 text-xs leading-relaxed text-muted">{row.detail}</td>
                      <td className="px-4 py-3 text-xs font-medium text-ink">{row.party}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {listing.fulfilment.accessNotes && (
                <p className="border-t border-line bg-ivory/70 px-4 py-2.5 text-xs text-muted">
                  <strong className="text-ink">Site access note:</strong>{" "}
                  {listing.fulfilment.accessNotes}
                </p>
              )}
            </div>
          </section>

          {/* Section 08 — Asset Passport */}
          <AssetPassportCard listing={listing} />

          {/* Commercial Tools: WhatsApp Spec Brief, Print, Landed Cost & Condition Rubric */}
          <PdpCommercialTools listing={listing} />
        </div>

        {/* Right 5 columns: Sticky commercial summary & inquiry actions */}
        <div className="lg:col-span-5">
          <PdpActionsPanel listing={listing} />
        </div>
      </div>

      {/* Related Demonstration Equipment */}
      {related.length > 0 && (
        <section aria-labelledby="pdp-related" className="mt-16 border-t border-line pt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="rv-eyebrow">Related Demonstration Assets</p>
              <h2 id="pdp-related" className="mt-1 font-display text-2xl font-medium text-ink">
                From the same clearance or category
              </h2>
            </div>
            <Link
              href={`/marketplace?category=${listing.category}`}
              className="text-xs font-semibold text-forest hover:underline"
            >
              More in {category.label} →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
