"use client";

import { Clock, Globe2, Plus, Send } from "lucide-react";
import type { SourcingReferenceItem } from "@/domain/types";
import { SECTOR_BY_ID } from "@/domain/vocabulary";
import { formatMyr } from "@/domain/format";
import { EquipmentMedia } from "@/components/media/EquipmentMedia";
import { useTray } from "@/components/providers/TrayProvider";

/**
 * Tier 2 — Malaysia-Wide On-Demand Sourcing Reference Card.
 * Visually distinct from Tier 1 Ready Lots: transparently badged `Sourced on Request`,
 * displays indicative market price band & turnaround, and supports 1-click Quote OR + Basket.
 */
export function ReferenceCard({ item }: { item: SourcingReferenceItem }) {
  const { openInquiry, addToBasket, isInBasket, hydrated } = useTray();
  const inBasket = hydrated && isInBasket(item.id);
  const sector = SECTOR_BY_ID[item.sector];
  const rangeLabel = `${formatMyr(item.indicativeMinMyr)} – ${formatMyr(item.indicativeMaxMyr)}`;
  const coverageLabel =
    item.coverageRegions.length >= 5
      ? "All Malaysia"
      : item.coverageRegions.length >= 4
        ? "Peninsular MY"
        : "Major MY Hubs";

  function handleRequestQuote() {
    openInquiry({
      kind: "on-demand-sourcing",
      referenceId: item.id,
      sector: item.sector,
      subjectTitle: item.title,
      indicativeRangeLabel: rangeLabel,
      askingPriceMyr: item.indicativeMinMyr,
      defaultQuantity: 1,
      defaultMessage: `Please source real options in Malaysia for: ${item.title} (${item.subtitle}).`,
    });
  }

  function handleAddBasket() {
    addToBasket({
      id: item.id,
      tier: "on-demand-reference",
      title: item.title,
      quantity: 1,
      unitLabel: item.unitLabel,
      indicativeMyr: Math.round((item.indicativeMinMyr + item.indicativeMaxMyr) / 2),
      sector: item.sector,
    });
  }

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-dashed border-line-strong bg-surface transition-all duration-200 hover:border-forest hover:shadow-[var(--shadow-subtle)]">
      <div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-xl">
          <EquipmentMedia
            image={item.image}
            fallbackDrawing={item.drawing}
            showDisclosureBadge={false}
            className="h-full w-full"
            imageClassName="group-hover:scale-[1.02]"
          />
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-md border border-amber-900/20 bg-status-pending-bg/95 px-2 py-0.5 text-[11px] font-semibold text-status-pending-fg backdrop-blur-[2px]">
            Sourced on Request · Reference
          </span>
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-forest/85 px-2 py-0.5 text-[10px] font-medium text-ivory">
            <Globe2 className="h-3 w-3 text-sage" aria-hidden="true" />
            {coverageLabel}
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
            <span className="font-mono">{item.id}</span>
            <span className="truncate">{sector.shortLabel}</span>
          </div>

          <h3 className="mt-1.5 font-display text-base font-medium leading-snug text-ink">
            {item.title}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted">{item.subtitle}</p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1 rounded-md border border-line bg-ivory px-2 py-0.5 text-ink">
              <Clock className="h-3 w-3 text-forest" aria-hidden="true" />
              {item.typicalTurnaround}
            </span>
            {item.requiresSpecialistCheck && (
              <span className="rounded-md border border-line bg-ivory px-2 py-0.5 text-muted">
                Specialist check
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-line px-4 py-3.5 sm:px-5">
        <div className="mb-3">
          <span className="block text-[10px] font-medium tracking-wider uppercase text-muted">
            Indicative MY market range / {item.unitLabel}
          </span>
          <span className="font-display text-base font-semibold text-ink tabular-nums">
            {rangeLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddBasket}
            className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-line bg-ivory px-2.5 text-xs font-medium text-ink transition-colors hover:border-forest"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {inBasket ? "Added" : "Basket"}
          </button>
          <button
            type="button"
            onClick={handleRequestQuote}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-forest px-3 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover"
          >
            <Send className="h-3 w-3" aria-hidden="true" />
            Request quote
          </button>
        </div>
      </div>
    </article>
  );
}
