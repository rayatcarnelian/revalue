"use client";

import Link from "next/link";
import { Bookmark, MapPin, MessageSquareText, Plus, Scale } from "lucide-react";
import type { PublicListing } from "@/domain/types";
import { CATEGORY_BY_ID } from "@/domain/vocabulary";
import { formatDimensions, formatMyr } from "@/domain/format";
import { cn } from "@/lib/cn";
import { EquipmentMedia } from "@/components/media/EquipmentMedia";
import { ConditionBadge, InspectionBadge } from "@/components/ui/StatusBadge";
import { useTray } from "@/components/providers/TrayProvider";

interface ProductCardProps {
  listing: PublicListing;
  variant?: "grid" | "list";
  priority?: boolean;
}

export function ProductCard({ listing, variant = "grid", priority = false }: ProductCardProps) {
  const {
    hydrated,
    isSaved,
    isCompared,
    isInBasket,
    toggleSaved,
    toggleCompare,
    addToBasket,
    openInquiry,
  } = useTray();
  const saved = hydrated && isSaved(listing.id);
  const compared = hydrated && isCompared(listing.id);
  const inBasket = hydrated && isInBasket(listing.id);
  const primaryImage = listing.images[0]!;
  const cat = CATEGORY_BY_ID[listing.category];

  function handleAddToBasket() {
    addToBasket({
      id: listing.id,
      tier: "ready-lot",
      title: listing.title,
      quantity: 1,
      unitLabel: `lot (${listing.quantity} ${listing.unitLabel})`,
      indicativeMyr: listing.askingPriceMyr,
    });
  }

  if (variant === "list") {
    return (
      <article className="group grid grid-cols-1 gap-5 rounded-xl border border-line bg-surface p-4 transition-colors duration-200 hover:border-line-strong md:grid-cols-12 md:p-5">
        <Link
          href={`/marketplace/${listing.slug}`}
          className="relative block aspect-[4/3] overflow-hidden rounded-lg md:col-span-4"
        >
          <EquipmentMedia
            image={primaryImage}
            fallbackDrawing={listing.drawing}
            priority={priority}
            sizes="(max-width: 768px) 100vw, 340px"
            className="h-full w-full"
            imageClassName="group-hover:scale-[1.02]"
          />
        </Link>

        <div className="flex flex-col justify-between gap-4 md:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span className="font-mono text-[11px] tracking-wider text-muted">
                {listing.id} · {cat.shortLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {listing.area}
              </span>
            </div>

            <Link href={`/marketplace/${listing.slug}`} className="mt-1.5 block">
              <h3 className="font-display text-lg font-medium text-ink transition-colors group-hover:text-forest">
                {listing.title}
              </h3>
              <p className="text-xs text-muted">{listing.subtitle}</p>
            </Link>

            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted">
              {listing.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ConditionBadge condition={listing.condition} />
              {listing.passport.inspection === "independently-inspected" && (
                <InspectionBadge status={listing.passport.inspection} />
              )}
              <span className="rounded-md border border-line bg-ivory px-2 py-0.5 text-xs text-ink tabular-nums">
                Qty {listing.quantity} {listing.unitLabel}
              </span>
              <span className="rounded-md border border-line bg-ivory px-2 py-0.5 text-xs text-muted tabular-nums">
                {formatDimensions(listing.dimensions)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3.5">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-muted">
                Asking price ({listing.priceBasis === "per-lot" ? "lot" : "unit"})
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-xl font-semibold text-ink tabular-nums">
                  {formatMyr(listing.askingPriceMyr)}
                </span>
                {listing.unitPriceMyr && (
                  <span className="text-xs text-muted tabular-nums">
                    ({formatMyr(listing.unitPriceMyr)} / unit ind.)
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={saved}
                aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
                onClick={() => toggleSaved(listing.id, listing.title)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                  saved
                    ? "border-forest bg-forest text-ivory"
                    : "border-line bg-ivory text-ink hover:border-forest",
                )}
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{saved ? "Saved" : "Save"}</span>
              </button>

              <button
                type="button"
                aria-pressed={compared}
                aria-label={
                  compared
                    ? `Remove ${listing.title} from comparison`
                    : `Add ${listing.title} to comparison`
                }
                onClick={() => toggleCompare(listing.id, listing.title)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                  compared
                    ? "border-forest bg-sage-tint text-forest"
                    : "border-line bg-ivory text-ink hover:border-forest",
                )}
              >
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{compared ? "Comparing" : "Compare"}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  openInquiry({
                    kind: "quotation",
                    assetId: listing.id,
                    subjectTitle: listing.title,
                    askingPriceMyr: listing.askingPriceMyr,
                    defaultQuantity: listing.quantity,
                  })
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-forest px-3.5 text-xs font-medium text-ivory transition-colors hover:bg-forest-hover"
              >
                <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                Inquire
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-line bg-surface transition-all duration-200 hover:border-line-strong hover:shadow-[var(--shadow-subtle)]">
      <div>
        <div className="relative">
          <Link
            href={`/marketplace/${listing.slug}`}
            className="block aspect-[4/3] overflow-hidden rounded-t-xl"
          >
            <EquipmentMedia
              image={primaryImage}
              fallbackDrawing={listing.drawing}
              priority={priority}
              className="h-full w-full"
              imageClassName="group-hover:scale-[1.025]"
            />
          </Link>

          {/* Top-right Save & Compare quick controls */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={compared}
              aria-label={
                compared
                  ? `Remove ${listing.title} from comparison`
                  : `Add ${listing.title} to comparison`
              }
              onClick={() => toggleCompare(listing.id, listing.title)}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs transition-colors",
                compared
                  ? "border-forest bg-forest text-ivory"
                  : "border-line bg-surface/92 text-ink hover:border-forest",
              )}
              title="Compare asset"
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-pressed={saved}
              aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
              onClick={() => toggleSaved(listing.id, listing.title)}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs transition-colors",
                saved
                  ? "border-forest bg-forest text-ivory"
                  : "border-line bg-surface/92 text-ink hover:border-forest",
              )}
              title="Save asset"
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
            <span className="font-mono tracking-wider">{listing.id}</span>
            <span className="truncate">{listing.area}</span>
          </div>

          <Link href={`/marketplace/${listing.slug}`} className="mt-1.5 block">
            <h3 className="font-display text-base font-medium leading-snug text-ink transition-colors group-hover:text-forest">
              {listing.title}
            </h3>
            <p className="mt-0.5 line-clamp-1 text-xs text-muted">{listing.subtitle}</p>
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <ConditionBadge condition={listing.condition} />
            <span className="rounded-md border border-line bg-ivory px-2 py-0.5 text-xs text-ink tabular-nums">
              Qty {listing.quantity} {listing.unitLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3.5 sm:px-5">
        <div>
          <span className="block text-[10px] font-medium tracking-wider uppercase text-muted">
            Asking ({listing.priceBasis === "per-lot" ? "lot" : "unit"})
          </span>
          <span className="font-display text-lg font-semibold text-ink tabular-nums">
            {formatMyr(listing.askingPriceMyr)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleAddToBasket}
            title="Add lot to Quote Basket"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-line bg-ivory px-2.5 text-xs font-medium text-ink transition-colors hover:border-forest"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {inBasket ? "In basket" : "Basket"}
          </button>
          <button
            type="button"
            onClick={() =>
              openInquiry({
                kind: "quotation",
                assetId: listing.id,
                subjectTitle: listing.title,
                askingPriceMyr: listing.askingPriceMyr,
                defaultQuantity: listing.quantity,
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-forest/20 bg-forest px-3 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover"
          >
            Inquire
          </button>
        </div>
      </div>
    </article>
  );
}
