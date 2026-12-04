"use client";

import Link from "next/link";
import { X } from "lucide-react";
import type { PublicListing } from "@/domain/types";
import {
  AVAILABILITY,
  CATEGORY_BY_ID,
  CONDITIONS,
  INSPECTION,
  RESPONSIBILITY,
} from "@/domain/vocabulary";
import { formatDimensions, formatMyr } from "@/domain/format";
import { EquipmentMedia } from "@/components/media/EquipmentMedia";
import { useTray } from "@/components/providers/TrayProvider";

export function CompareViewClient({ allListings }: { allListings: PublicListing[] }) {
  const { hydrated, compareIds, toggleCompare, clearCompare, openInquiry } = useTray();

  const items = hydrated
    ? compareIds
        .map((id) => allListings.find((l) => l.id === id))
        .filter((l): l is PublicListing => Boolean(l))
        .slice(0, 3)
    : [];

  const rows: {
    label: string;
    render: (item: PublicListing) => string;
  }[] = [
    { label: "Category", render: (i) => CATEGORY_BY_ID[i.category].label },
    { label: "Asking price (lot)", render: (i) => formatMyr(i.askingPriceMyr) },
    {
      label: "Indicative per-unit price",
      render: (i) => (i.unitPriceMyr ? formatMyr(i.unitPriceMyr) : "Lot only"),
    },
    { label: "Available quantity", render: (i) => `${i.quantity} ${i.unitLabel}` },
    { label: "Dimensions (W × D × H)", render: (i) => formatDimensions(i.dimensions) },
    { label: "Seller-reported condition", render: (i) => CONDITIONS[i.condition].label },
    {
      label: "Disclosed defects",
      render: (i) =>
        i.knownDefects.length > 0 ? `${i.knownDefects.length} reported` : "None reported",
    },
    { label: "Inspection status", render: (i) => INSPECTION[i.passport.inspection] },
    { label: "Availability", render: (i) => AVAILABILITY[i.availability].label },
    { label: "Location", render: (i) => i.area },
    {
      label: "Collection responsibility",
      render: (i) => RESPONSIBILITY[i.fulfilment.collectionResponsibility],
    },
    {
      label: "Dismantling responsibility",
      render: (i) => RESPONSIBILITY[i.fulfilment.dismantlingResponsibility],
    },
  ];

  return (
    <div className="rv-container py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
        <div>
          <p className="rv-eyebrow">Side-by-side comparison · Up to 3 demonstration assets</p>
          <h1 className="rv-section-heading mt-1.5 text-ink">Equipment comparison</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Rows where selected assets differ are highlighted factually to assist review. ReValue
            does not declare any asset technically suitable for your site; inspect before agreeing
            terms.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-muted hover:border-forest hover:text-ink"
          >
            Clear comparison
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-xl border border-line bg-surface p-10 text-center">
          <p className="rv-eyebrow">No assets selected</p>
          <h2 className="mt-2 font-display text-2xl font-medium text-ink">
            Select up to three demonstration assets to compare.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Click the Compare icon on any equipment card or detail page to populate this matrix.
          </p>
          <Link
            href="/marketplace"
            className="mt-6 inline-flex h-11 items-center rounded-lg bg-forest px-5 text-xs font-semibold text-ivory hover:bg-forest-hover"
          >
            Browse marketplace →
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line align-top">
                <th scope="col" className="w-48 bg-ivory p-4 text-xs font-semibold text-muted">
                  Attribute
                </th>
                {items.map((item) => (
                  <th key={item.id} scope="col" className="p-4 font-normal">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs text-muted">{item.id}</span>
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id, item.title)}
                        aria-label={`Remove ${item.title} from comparison`}
                        className="rounded p-1 text-muted hover:bg-ivory hover:text-ink"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <Link
                      href={`/marketplace/${item.slug}`}
                      className="mt-2 block aspect-[4/3] overflow-hidden rounded-lg"
                    >
                      <EquipmentMedia
                        image={item.images[0]!}
                        fallbackDrawing={item.drawing}
                        sizes="280px"
                        className="h-full w-full"
                      />
                    </Link>
                    <Link
                      href={`/marketplace/${item.slug}`}
                      className="mt-3 block font-display text-base font-medium text-ink hover:text-forest"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">{item.subtitle}</p>
                    <button
                      type="button"
                      onClick={() =>
                        openInquiry({
                          kind: "quotation",
                          assetId: item.id,
                          subjectTitle: item.title,
                          askingPriceMyr: item.askingPriceMyr,
                          defaultQuantity: item.quantity,
                        })
                      }
                      className="mt-3 h-9 w-full rounded-lg bg-forest text-xs font-semibold text-ivory hover:bg-forest-hover"
                    >
                      Request quotation
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => {
                const values = items.map((i) => row.render(i));
                const differs = items.length > 1 && new Set(values).size > 1;
                return (
                  <tr key={row.label} className={differs ? "bg-ivory/65" : undefined}>
                    <th scope="row" className="p-4 text-xs font-semibold text-ink">
                      <span>{row.label}</span>
                      {differs && (
                        <span className="mt-0.5 block text-[10px] font-normal text-forest">
                          Differs across selection
                        </span>
                      )}
                    </th>
                    {items.map((item, idx) => (
                      <td key={item.id} className="p-4 text-xs text-ink tabular-nums">
                        {values[idx]}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
