import type { Dimensions, Maybe } from "./types";

const myrFormatter = new Intl.NumberFormat("en-MY", {
  maximumFractionDigits: 0,
});

/** Formats a Ringgit amount consistently as `RM 1,920`. */
export function formatMyr(amount: Maybe<number>): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "Unknown";
  return `RM ${myrFormatter.format(Math.round(amount))}`;
}

/** Never fabricates missing values: returns `"Unknown"` when null, undefined or blank. */
export function displayUnknown(value: Maybe<string | number>): string {
  if (value === null || value === undefined) return "Unknown";
  if (typeof value === "string" && value.trim().length === 0) return "Unknown";
  return String(value);
}

/** Formats physical dimensions in centimetres (`150 × 60 × 85 cm`), or `"Unknown"` where unreported. */
export function formatDimensions(dim: Dimensions): string {
  const { widthCm, depthCm, heightCm } = dim;
  if (widthCm === null && depthCm === null && heightCm === null) return "Unknown";
  const parts = [
    widthCm !== null ? `${widthCm}` : "?",
    depthCm !== null ? `${depthCm}` : "?",
    heightCm !== null ? `${heightCm}` : "?",
  ];
  return `${parts.join(" × ")} cm`;
}

/** Formats ISO date strings (`YYYY-MM-DD` or ISO timestamp) into calm editorial dates (`28 Nov 2026`). */
export function formatDate(iso: Maybe<string>): string {
  if (!iso) return "Unknown";
  const parsed = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(parsed.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
