import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { formatDate, formatMyr } from "@/domain/format";
import { EquipmentMedia } from "@/components/media/EquipmentMedia";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { TriggerInquiryButton } from "@/components/marketplace/TriggerInquiryButton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const col = await marketplaceRepo.getPublishedCollectionBySlug(slug);
  if (!col) return { title: "Clearance not found" };
  return { title: `${col.title} (${col.id})` };
}

export default async function ClearanceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const col = await marketplaceRepo.getPublishedCollectionBySlug(slug);
  if (!col) notFound();

  return (
    <div className="rv-container py-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/clearances" className="hover:text-ink">
          Business clearances
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span aria-current="page" className="font-medium text-ink">
          {col.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-8 rounded-xl border border-line bg-surface p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="aspect-[3/2] overflow-hidden rounded-lg">
            <EquipmentMedia
              image={col.heroImage}
              fallbackDrawing={col.listings[0]?.drawing ?? "table-rect"}
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <span className="rounded-md border border-amber-800/20 bg-status-pending-bg px-2.5 py-0.5 text-xs font-medium text-status-pending-fg">
              Demonstration clearance project · Fictional seller
            </span>
            <h1 className="mt-3 font-display text-3xl font-medium text-ink">{col.title}</h1>
            <p className="mt-1 text-xs text-muted">
              {col.area} · Target clearance: {formatDate(col.clearanceDeadline)}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink/90">{col.story}</p>
          </div>

          <div className="mt-6 rounded-lg border border-line bg-ivory p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs uppercase tracking-wider text-muted">
                Complete package asking price
              </span>
              <span className="text-xs text-muted tabular-nums">
                {col.listings.length} lots · Individual total {formatMyr(col.itemsTotalMyr)}
              </span>
            </div>
            <p className="mt-1 font-display text-3xl font-semibold text-forest tabular-nums">
              {formatMyr(col.packagePriceMyr)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <TriggerInquiryButton
                kind="collection-interest"
                collectionId={col.id}
                subjectTitle={`${col.title} (full package)`}
                askingPriceMyr={col.packagePriceMyr}
                label="Express interest in full package"
              />
              <TriggerInquiryButton
                kind="inspection"
                collectionId={col.id}
                subjectTitle={`${col.title} (site viewing)`}
                askingPriceMyr={col.packagePriceMyr}
                label="Request site viewing"
                variant="secondary"
              />
            </div>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <div className="mb-6">
          <p className="rv-eyebrow">Individual lots in this clearance</p>
          <h2 className="mt-1 font-display text-2xl font-medium text-ink">
            Browse or inquire on individual items
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {col.listings.map((item) => (
            <ProductCard key={item.id} listing={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
