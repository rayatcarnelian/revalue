import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { DrawingKind, GalleryImage } from "@/domain/types";

/**
 * Demonstration image registry.
 *
 * All photographs in /public/images/demo are AI-generated ILLUSTRATIVE images created for this
 * prototype (see docs/IMAGE_MANIFEST.md). They are never evidence of any item's condition.
 *
 * If an expected file is not present, a clearly labelled technical-drawing placeholder is used
 * instead. Dropping a correctly named file into /public/images/demo replaces the placeholder
 * automatically on the next build — no code change required.
 */

const DEMO_DIR = path.join(process.cwd(), "public", "images", "demo");
const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

function resolveFile(base: string): string | null {
  for (const ext of EXTENSIONS) {
    if (fs.existsSync(path.join(DEMO_DIR, base + ext))) return `/images/demo/${base}${ext}`;
  }
  return null;
}

export interface ManifestEntry {
  file: string;
  aspect: "4:3" | "3:2" | "16:9";
  usage: string;
  present: boolean;
}

export const IMAGE_MANIFEST: ManifestEntry[] = [];

const SIZES = {
  "4:3": { width: 1200, height: 896 },
  "3:2": { width: 1264, height: 848 },
  "16:9": { width: 1376, height: 768 },
} as const;

export function demoImage(
  base: string,
  alt: string,
  drawing: DrawingKind,
  opts: { aspect?: "4:3" | "3:2" | "16:9"; kind?: "illustrative-photo" | "detail-photo"; usage?: string } = {},
): GalleryImage {
  const aspect = opts.aspect ?? "4:3";
  const src = resolveFile(base);
  if (!IMAGE_MANIFEST.some((m) => m.file === base)) {
    IMAGE_MANIFEST.push({ file: base, aspect, usage: opts.usage ?? alt, present: src !== null });
  }
  const size = SIZES[aspect];
  if (src) {
    return { src, ...size, alt, kind: opts.kind ?? "illustrative-photo", drawing };
  }
  return { src: null, ...size, alt, kind: "placeholder", drawing };
}

export const HERO_IMAGE = demoImage(
  "hero-cafe-interior",
  "Illustrative image: a quiet café interior with bentwood chairs, marble bistro tables and an oak service counter",
  "table-round",
  { aspect: "16:9", usage: "Homepage hero" },
);
