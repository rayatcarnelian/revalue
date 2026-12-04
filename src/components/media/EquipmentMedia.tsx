import Image from "next/image";
import type { DrawingKind, GalleryImage } from "@/domain/types";
import { cn } from "@/lib/cn";
import { EquipmentArtwork } from "./EquipmentArtwork";

interface EquipmentMediaProps {
  image: GalleryImage;
  fallbackDrawing?: DrawingKind;
  priority?: boolean;
  sizes?: string;
  showDisclosureBadge?: boolean;
  className?: string;
  imageClassName?: string;
}

/**
 * Unified equipment media frame.
 * - Renders locally hosted photography with explicit dimensions when `image.src` is present.
 * - Renders a clearly labelled orthographic drawing placeholder when `image.src` is null.
 * - Keeps illustrative / demonstration labelling explicit so imagery is never mistaken for
 *   verified condition photography.
 */
export function EquipmentMedia({
  image,
  fallbackDrawing = "worktable",
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
  showDisclosureBadge = true,
  className,
  imageClassName,
}: EquipmentMediaProps) {
  const isPlaceholder = !image.src;

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-ivory-deep select-none",
        className,
      )}
    >
      {image.src ? (
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          priority={priority}
          sizes={sizes}
          className={cn(
            "h-full w-full object-cover transition-transform duration-300 ease-out",
            imageClassName,
          )}
        />
      ) : (
        <EquipmentArtwork
          kind={image.drawing ?? fallbackDrawing}
          className={cn("h-full w-full", imageClassName)}
        />
      )}

      {showDisclosureBadge && (
        <span
          className={cn(
            "pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium tracking-wide",
            isPlaceholder
              ? "border border-line-strong bg-ivory/95 text-muted"
              : "bg-forest/82 text-ivory backdrop-blur-[2px]",
          )}
        >
          {isPlaceholder ? "Placeholder · Illustration" : "Illustrative · Demo"}
        </span>
      )}
    </div>
  );
}
