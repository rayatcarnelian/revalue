import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { formatDate, formatMyr } from "@/domain/format";
import { EquipmentMedia } from "@/components/media/EquipmentMedia";

export const metadata: Metadata = {
  title: "Business Clearances",
  description:
    "Demonstration complete-floor commercial equipment packages in Klang Valley, Malaysia.",
};

export default async function ClearancesPage() {
  const collections = await marketplaceRepo.listPublishedCollections();

  return (
    <div className="rv-container py-10 lg:py-14">
      <div className="max-w-3xl border-b border-line pb-8">
        <p className="rv-eyebrow">Demonstration Clearance Projects · Klang Valley</p>
        <h1 className="rv-section-heading mt-2 text-ink">Complete business clearances</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          When a café, restaurant, catering kitchen or studio relocates or closes, grouping
          compatible assets into one coordinated clearance package simplifies inspection and
          collection. Every collection below is a fictional pre-launch demonstration.
        </p>
      </div>

      <div className="mt-10 space-y-10">
        {collections.map((col) => (
          <article
            key={col.id}
            className="grid grid-cols-1 overflow-hidden rounded-xl border border-line bg-surface lg:grid-cols-12"
          >
            <Link
              href={`/clearances/${col.slug}`}
              className="block aspect-[3/2] lg:col-span-5 lg:aspect-auto"
            >
              <EquipmentMedia
                image={col.heroImage}
                fallbackDrawing={col.listings[0]?.drawing ?? "table-rect"}
                sizes="(max-width: 1024px) 100vw, 540px"
                className="h-full w-full"
              />
            </Link>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-md border border-amber-800/20 bg-status-pending-bg px-2.5 py-0.5 font-medium text-status-pending-fg">
                    Demonstration collection · {col.id}
                  </span>
                  <span className="text-muted">{col.area}</span>
                </div>

                <Link href={`/clearances/${col.slug}`} className="mt-3 block">
                  <h2 className="font-display text-2xl font-medium text-ink hover:text-forest">
                    {col.title}
                  </h2>
                </Link>
                <p className="mt-2 text-sm leading-relaxed text-muted">{col.story}</p>

                <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {col.listings.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ivory px-3 py-2 text-xs"
                    >
                      <span className="truncate font-medium text-ink">
                        {item.title} ({item.quantity})
                      </span>
                      <span className="shrink-0 text-muted tabular-nums">
                        {formatMyr(item.askingPriceMyr)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-muted">
                    Full package asking price
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-2xl font-semibold text-forest tabular-nums">
                      {formatMyr(col.packagePriceMyr)}
                    </span>
                    <span className="text-xs text-muted tabular-nums">
                      (Separate lots sum to {formatMyr(col.itemsTotalMyr)})
                    </span>
                  </div>
                  {col.clearanceDeadline && (
                    <span className="text-xs text-muted">
                      Target clearance date: {formatDate(col.clearanceDeadline)}
                    </span>
                  )}
                </div>

                <Link
                  href={`/clearances/${col.slug}`}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-forest px-5 text-xs font-semibold text-ivory hover:bg-forest-hover"
                >
                  Open collection ({col.listings.length} lots)
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
