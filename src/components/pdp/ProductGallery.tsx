"use client";

import React, { useCallback, useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { DrawingKind, GalleryImage } from "@/domain/types";
import { cn } from "@/lib/cn";
import { EquipmentMedia } from "@/components/media/EquipmentMedia";

interface ProductGalleryProps {
  title: string;
  images: GalleryImage[];
  fallbackDrawing: DrawingKind;
}

export function ProductGallery({ title, images, fallbackDrawing }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const total = images.length;
  const safeIndex = activeIndex < total ? activeIndex : 0;
  const current = images[safeIndex]!;

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + total) % total);
  }, [total]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % total);
  }, [total]);

  useEffect(() => {
    if (!lightboxOpen || total <= 1) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, total, prev, next]);

  return (
    <div>
      {/* Primary media stage */}
      <div className="group relative overflow-hidden rounded-xl border border-line bg-ivory-deep">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Open fullscreen image viewer for ${title}`}
          className="block aspect-[4/3] w-full text-left"
        >
          <EquipmentMedia
            image={current}
            fallbackDrawing={fallbackDrawing}
            priority
            sizes="(max-width: 1024px) 100vw, 720px"
            className="h-full w-full"
          />
        </button>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/92 px-2.5 py-1.5 text-xs font-medium text-ink shadow-sm transition-colors hover:border-forest"
        >
          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Fullscreen</span>
        </button>

        {total > 1 && (
          <div className="absolute right-3 bottom-3 flex items-center gap-1">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface/92 text-ink hover:border-forest"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface/92 text-ink hover:border-forest"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {total > 1 && (
        <div
          role="tablist"
          aria-label="Equipment image thumbnails"
          className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-5"
        >
          {images.map((img, idx) => {
            const selected = idx === safeIndex;
            return (
              <button
                key={`${img.alt}-${idx}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`View image ${idx + 1} of ${total}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "overflow-hidden rounded-lg border aspect-[4/3] transition-all",
                  selected
                    ? "border-forest ring-2 ring-forest/30"
                    : "border-line opacity-80 hover:opacity-100",
                )}
              >
                <EquipmentMedia
                  image={img}
                  fallbackDrawing={fallbackDrawing}
                  sizes="140px"
                  showDisclosureBadge={false}
                  className="h-full w-full"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Accessible Fullscreen Lightbox */}
      <Dialog.Root open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/88 backdrop-blur-xs" />
          <Dialog.Content className="fixed inset-4 z-50 flex flex-col justify-between rounded-xl border border-ivory/15 bg-forest p-4 text-ivory shadow-2xl sm:inset-8 sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-ivory/15 pb-3">
              <div>
                <Dialog.Title className="font-display text-base font-medium text-ivory">
                  {title} ({safeIndex + 1} / {total})
                </Dialog.Title>
                <Dialog.Description className="text-xs text-ivory/70">
                  {current.alt} — Use Left/Right arrow keys to switch images, Escape to close.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close fullscreen viewer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ivory/25 text-ivory hover:bg-ivory/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            <div className="relative my-4 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg bg-ivory-deep">
              <EquipmentMedia
                image={current}
                fallbackDrawing={fallbackDrawing}
                sizes="90vw"
                className="h-full max-h-[72dvh] w-full"
                imageClassName="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-ivory/15 pt-3 text-xs text-ivory/75">
              <span>
                Disclosure: demonstration media illustrates equipment category and layout only —
                never physical condition evidence.
              </span>
              {total > 1 && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-ivory/25 px-3 font-medium text-ivory hover:bg-ivory/10"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-ivory/25 px-3 font-medium text-ivory hover:bg-ivory/10"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
