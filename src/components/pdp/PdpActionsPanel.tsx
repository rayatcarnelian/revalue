"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Bookmark, Calendar, Eye, MapPin, MessageSquareText, Scale } from "lucide-react";
import type { PublicListing } from "@/domain/types";
import { formatDate, formatMyr } from "@/domain/format";
import { cn } from "@/lib/cn";
import { AvailabilityBadge, ConditionBadge, InspectionBadge } from "@/components/ui/StatusBadge";
import { useTray } from "@/components/providers/TrayProvider";

export function PdpActionsPanel({ listing }: { listing: PublicListing }) {
  const {
    hydrated,
    isSaved,
    isCompared,
    toggleSaved,
    toggleCompare,
    recordViewed,
    openInquiry,
  } = useTray();

  useEffect(() => {
    recordViewed(listing.id);
  }, [listing.id, recordViewed]);

  const saved = hydrated && isSaved(listing.id);
  const compared = hydrated && isCompared(listing.id);

  function triggerQuotation() {
    openInquiry({
      kind: "quotation",
      assetId: listing.id,
      subjectTitle: listing.title,
      askingPriceMyr: listing.askingPriceMyr,
      defaultQuantity: listing.quantity,
    });
  }

  function triggerInspection() {
    openInquiry({
      kind: "inspection",
      assetId: listing.id,
      subjectTitle: listing.title,
      askingPriceMyr: listing.askingPriceMyr,
      defaultQuantity: listing.quantity,
    });
  }

  return (
    <>
      <div className="rounded-xl border border-line-strong bg-surface p-5 shadow-[var(--shadow-subtle)] sm:p-6 lg:sticky lg:top-28">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span className="font-mono font-semibold text-ink">{listing.id}</span>
          <span>Updated {formatDate(listing.updatedAt)}</span>
        </div>

        <h1 className="mt-2 font-display text-2xl font-medium leading-tight text-ink sm:text-3xl">
          {listing.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{listing.subtitle}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <ConditionBadge condition={listing.condition} />
          <AvailabilityBadge status={listing.availability} />
          <InspectionBadge status={listing.passport.inspection} />
        </div>

        {/* Asking price vs Final quotation distinction */}
        <div className="mt-5 rounded-lg border border-line bg-ivory p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-muted">
              Seller asking price ({listing.priceBasis === "per-lot" ? "full lot" : "per unit"})
            </span>
            <span className="text-xs font-medium text-ink tabular-nums">
              Available: {listing.quantity} {listing.unitLabel}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
            <span className="font-display text-3xl font-semibold text-ink tabular-nums">
              {formatMyr(listing.askingPriceMyr)}
            </span>
            {listing.unitPriceMyr && (
              <span className="text-xs text-muted tabular-nums">
                ({formatMyr(listing.unitPriceMyr)} / unit indicative)
              </span>
            )}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            Asking price only — not a binding quotation or checkout price. Final commercial terms,
            collection schedule and any service fee are confirmed in writing after inspection.
          </p>
        </div>

        <dl className="mt-4 space-y-2 text-xs text-muted">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
            <dt className="sr-only">Location</dt>
            <dd className="text-ink">{listing.area} (exact site shared on confirmed viewing)</dd>
          </div>
          {listing.clearanceDeadline && (
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
              <dt className="sr-only">Target clearance deadline</dt>
              <dd>Target seller clearance date: {formatDate(listing.clearanceDeadline)}</dd>
            </div>
          )}
        </dl>

        {/* Primary & Secondary CTAs — No direct checkout */}
        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={triggerQuotation}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-5 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            Request quotation
          </button>

          <button
            type="button"
            onClick={triggerInspection}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-forest/30 bg-ivory px-5 text-sm font-semibold text-forest transition-colors hover:border-forest hover:bg-sage-tint"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Request inspection
          </button>
        </div>

        {/* Save & Compare secondary actions */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={saved}
            onClick={() => toggleSaved(listing.id, listing.title)}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors",
              saved
                ? "border-forest bg-forest text-ivory"
                : "border-line bg-surface text-ink hover:border-forest",
            )}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            {saved ? "Saved" : "Save asset"}
          </button>

          <button
            type="button"
            aria-pressed={compared}
            onClick={() => toggleCompare(listing.id, listing.title)}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors",
              compared
                ? "border-forest bg-sage-tint text-forest"
                : "border-line bg-surface text-ink hover:border-forest",
            )}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            {compared ? "In compare" : "Add to compare"}
          </button>
        </div>

        {listing.collection && (
          <div className="mt-5 rounded-lg border border-line bg-ivory px-3.5 py-3 text-xs">
            <span className="block text-[11px] uppercase tracking-wider text-muted">
              Part of clearance package
            </span>
            <Link
              href={`/clearances/${listing.collection.slug}`}
              className="mt-0.5 inline-block font-semibold text-forest hover:underline"
            >
              {listing.collection.title} →
            </Link>
          </div>
        )}
      </div>

      {/* Accessible sticky mobile inquiry bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/96 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted">
              Asking ({listing.quantity} {listing.unitLabel})
            </span>
            <span className="font-display text-lg font-semibold text-ink tabular-nums">
              {formatMyr(listing.askingPriceMyr)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerInspection}
              className="h-10 rounded-lg border border-forest/30 bg-ivory px-3 text-xs font-semibold text-forest"
            >
              Inspect
            </button>
            <button
              type="button"
              onClick={triggerQuotation}
              className="h-10 rounded-lg bg-forest px-4 text-xs font-semibold text-ivory"
            >
              Request quotation
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
