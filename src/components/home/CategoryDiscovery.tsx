"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CategoryId, DrawingKind, GalleryImage } from "@/domain/types";
import { CATEGORIES, ROADMAP_CATEGORIES } from "@/domain/vocabulary";
import { cn } from "@/lib/cn";
import { EquipmentMedia } from "@/components/media/EquipmentMedia";

interface CategoryPreviewItem {
  id: CategoryId;
  count: number;
  sampleRange: string;
  scopeNote: string;
  image: GalleryImage;
  drawing: DrawingKind;
}

export function CategoryDiscovery({ previews }: { previews: CategoryPreviewItem[] }) {
  const [activeId, setActiveId] = useState<CategoryId>("restaurant-cafe");
  const activeDef = CATEGORIES.find((c) => c.id === activeId) ?? CATEGORIES[0]!;
  const activePreview = previews.find((p) => p.id === activeId) ?? previews[0]!;

  return (
    <div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left interactive category selector list */}
        <div className="lg:col-span-6">
          <div role="tablist" aria-label="Initial equipment categories" className="divide-y divide-line border-y border-line">
            {CATEGORIES.map((cat, idx) => {
              const preview = previews.find((p) => p.id === cat.id);
              const isSelected = cat.id === activeId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(cat.id)}
                  className={cn(
                    "group flex w-full items-start justify-between gap-4 py-5 text-left transition-colors",
                    isSelected ? "text-forest" : "text-ink/75 hover:text-ink",
                  )}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-muted">0{idx + 1}</span>
                    <div>
                      <span className="block font-display text-xl font-medium sm:text-2xl">
                        {cat.label}
                      </span>
                      <span className="mt-1 block max-w-md text-sm leading-relaxed text-muted">
                        {cat.description}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "mt-1 shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums",
                      isSelected
                        ? "border-forest bg-forest text-ivory"
                        : "border-line bg-surface text-muted",
                    )}
                  >
                    {preview?.count ?? 0} demo lots
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right visual preview panel */}
        <div role="tabpanel" className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="aspect-[16/10] w-full">
              <EquipmentMedia
                image={activePreview.image}
                fallbackDrawing={activePreview.drawing}
                sizes="(max-width: 1024px) 100vw, 620px"
                className="h-full w-full"
              />
            </div>
            <div className="p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rv-eyebrow">Pilot category in scope</span>
                <span className="text-xs font-medium text-muted tabular-nums">
                  Demo asking range: {activePreview.sampleRange}
                </span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-medium text-ink">
                {activeDef.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{activePreview.scopeNote}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {activeDef.examples.map((ex) => (
                  <Link
                    key={ex}
                    href={`/marketplace?category=${activeDef.id}&q=${encodeURIComponent(ex.split(" ")[0] ?? ex)}`}
                    className="rounded-md border border-line bg-ivory px-2.5 py-1 text-xs font-medium text-ink hover:border-forest"
                  >
                    {ex}
                  </Link>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                <span className="text-xs text-muted">
                  Non-electrical commercial assets · Klang Valley
                </span>
                <Link
                  href={`/marketplace?category=${activeDef.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
                >
                  Browse {activeDef.shortLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clearly labelled Future Roadmap strip */}
      <div className="mt-10 border-t border-line pt-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="rv-eyebrow">Planned expansion roadmap — Not currently open</p>
            <p className="mt-1 text-xs text-muted">
              Deferred until specialist inspection, technical disconnection and qualified dealer
              coverage are established.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {ROADMAP_CATEGORIES.map((item) => (
              <span
                key={item.label}
                title={item.note}
                className="rounded-md border border-dashed border-line-strong bg-ivory-deep/60 px-2.5 py-1 text-xs text-muted"
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
