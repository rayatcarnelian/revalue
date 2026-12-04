"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Globe2,
  LayoutGrid,
  List,
  Search,
  Send,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  Area,
  AvailabilityStatus,
  CatalogTier,
  MalaysiaRegion,
  PublicListing,
  ReportedCondition,
  SectorId,
  SourcingReferenceItem,
} from "@/domain/types";
import {
  AREAS,
  AVAILABILITY,
  CONDITIONS,
  CONDITION_ORDER,
  MALAYSIA_REGIONS,
  REGION_LABEL,
  SECTORS,
  SECTOR_BY_ID,
} from "@/domain/vocabulary";
import {
  serializeMarketplaceQuery,
  type MarketplaceQuery,
  type SortOption,
} from "@/domain/search";
import { formatMyr } from "@/domain/format";
import { cn } from "@/lib/cn";
import { ProductCard } from "./ProductCard";
import { ReferenceCard } from "./ReferenceCard";
import { useTray } from "@/components/providers/TrayProvider";

interface MarketplaceClientProps {
  initialQuery: MarketplaceQuery;
  readyResults: PublicListing[];
  referenceResults: SourcingReferenceItem[];
  allListings: PublicListing[];
  totalReferenceCount: number;
}

export function MarketplaceClient({
  initialQuery,
  readyResults,
  referenceResults,
  allListings,
  totalReferenceCount,
}: MarketplaceClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { hydrated, recentIds, openInquiry } = useTray();

  const [searchInput, setSearchInput] = useState(initialQuery.q ?? "");
  const [minPriceInput, setMinPriceInput] = useState(
    initialQuery.minPrice !== undefined ? String(initialQuery.minPrice) : "",
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    initialQuery.maxPrice !== undefined ? String(initialQuery.maxPrice) : "",
  );
  const [minQtyInput, setMinQtyInput] = useState(
    initialQuery.minQty !== undefined ? String(initialQuery.minQty) : "",
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const totalMatches = readyResults.length + referenceResults.length;

  function pushQuery(next: MarketplaceQuery) {
    const qs = serializeMarketplaceQuery(next);
    startTransition(() => {
      router.push(`/marketplace${qs}`, { scroll: false });
    });
  }

  function handleKeywordSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushQuery({ ...initialQuery, q: searchInput.trim() || undefined });
  }

  function applyNumericFilters(e: React.FormEvent) {
    e.preventDefault();
    const minP = minPriceInput.trim() ? Number(minPriceInput) : undefined;
    const maxP = maxPriceInput.trim() ? Number(maxPriceInput) : undefined;
    const minQ = minQtyInput.trim() ? Number(minQtyInput) : undefined;
    pushQuery({
      ...initialQuery,
      minPrice: minP !== undefined && Number.isFinite(minP) ? minP : undefined,
      maxPrice: maxP !== undefined && Number.isFinite(maxP) ? maxP : undefined,
      minQty: minQ !== undefined && Number.isFinite(minQ) ? minQ : undefined,
    });
    setMobileFiltersOpen(false);
  }

  function toggleArrayItem<T extends string>(list: T[] | undefined, value: T): T[] {
    const current = list ?? [];
    return current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
  }

  function clearAllFilters() {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinQtyInput("");
    pushQuery({ view: initialQuery.view, sort: "relevance", tier: "all" });
  }

  function openCustomSourcing(term?: string) {
    const label = term?.trim() || initialQuery.q || "Custom B2B commercial asset";
    openInquiry({
      kind: "on-demand-sourcing",
      sector: initialQuery.sector ?? null,
      defaultRegion: initialQuery.region ?? "klang-valley",
      subjectTitle: `Custom Malaysia Sourcing: ${label}`,
      defaultMessage: `Please source "${label}" for our business in Malaysia. Preferred specs / quantity / condition:`,
    });
  }

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];
  if (initialQuery.q) {
    activeChips.push({
      key: "q",
      label: `Search: “${initialQuery.q}”`,
      onRemove: () => {
        setSearchInput("");
        pushQuery({ ...initialQuery, q: undefined });
      },
    });
  }
  if (initialQuery.tier && initialQuery.tier !== "all") {
    activeChips.push({
      key: "tier",
      label: initialQuery.tier === "ready-lot" ? "Ready-to-Inspect Lots" : "Sourced on Request",
      onRemove: () => pushQuery({ ...initialQuery, tier: "all" }),
    });
  }
  if (initialQuery.sector) {
    activeChips.push({
      key: "sector",
      label: SECTOR_BY_ID[initialQuery.sector].shortLabel,
      onRemove: () => pushQuery({ ...initialQuery, sector: undefined }),
    });
  }
  if (initialQuery.region) {
    activeChips.push({
      key: "region",
      label: REGION_LABEL[initialQuery.region],
      onRemove: () => pushQuery({ ...initialQuery, region: undefined }),
    });
  }
  if (initialQuery.category) {
    activeChips.push({
      key: "cat",
      label: `Pilot category: ${initialQuery.category}`,
      onRemove: () => pushQuery({ ...initialQuery, category: undefined }),
    });
  }
  for (const area of initialQuery.areas ?? []) {
    activeChips.push({
      key: `area-${area}`,
      label: area,
      onRemove: () =>
        pushQuery({
          ...initialQuery,
          areas: (initialQuery.areas ?? []).filter((a) => a !== area),
        }),
    });
  }
  for (const cond of initialQuery.conditions ?? []) {
    activeChips.push({
      key: `cond-${cond}`,
      label: `Condition: ${CONDITIONS[cond].label}`,
      onRemove: () =>
        pushQuery({
          ...initialQuery,
          conditions: (initialQuery.conditions ?? []).filter((c) => c !== cond),
        }),
    });
  }
  if (initialQuery.availability) {
    activeChips.push({
      key: "avail",
      label: AVAILABILITY[initialQuery.availability].label,
      onRemove: () => pushQuery({ ...initialQuery, availability: undefined }),
    });
  }
  if (initialQuery.minPrice !== undefined || initialQuery.maxPrice !== undefined) {
    activeChips.push({
      key: "price",
      label: `Price: ${initialQuery.minPrice !== undefined ? formatMyr(initialQuery.minPrice) : "RM 0"} – ${
        initialQuery.maxPrice !== undefined ? formatMyr(initialQuery.maxPrice) : "Any"
      }`,
      onRemove: () => {
        setMinPriceInput("");
        setMaxPriceInput("");
        pushQuery({ ...initialQuery, minPrice: undefined, maxPrice: undefined });
      },
    });
  }
  if (initialQuery.minQty !== undefined) {
    activeChips.push({
      key: "qty",
      label: `Min qty: ${initialQuery.minQty}`,
      onRemove: () => {
        setMinQtyInput("");
        pushQuery({ ...initialQuery, minQty: undefined });
      },
    });
  }
  if (initialQuery.inspectedOnly) {
    activeChips.push({
      key: "inspected",
      label: "Independently inspected",
      onRemove: () => pushQuery({ ...initialQuery, inspectedOnly: undefined }),
    });
  }

  const recentListings = hydrated
    ? recentIds
        .map((id) => allListings.find((l) => l.id === id))
        .filter((l): l is PublicListing => Boolean(l))
        .slice(0, 4)
    : [];

  const filterPanel = (
    <div className="space-y-6">
      {/* Malaysian Region Filter */}
      <div>
        <h3 className="rv-eyebrow mb-2">Malaysian region</h3>
        <select
          aria-label="Filter by Malaysian region"
          value={initialQuery.region ?? ""}
          onChange={(e) =>
            pushQuery({
              ...initialQuery,
              region: (e.target.value || undefined) as MalaysiaRegion | undefined,
            })
          }
          className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink"
        >
          <option value="">All Malaysia (Nationwide)</option>
          {MALAYSIA_REGIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {/* 10 B2B Sectors */}
      <div className="border-t border-line pt-5">
        <h3 className="rv-eyebrow mb-2.5">10 B2B Commercial Sectors</h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => pushQuery({ ...initialQuery, sector: undefined, category: undefined })}
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
              !initialQuery.sector && !initialQuery.category
                ? "bg-forest text-ivory"
                : "text-ink hover:bg-ivory-deep",
            )}
          >
            <span>All 10 Malaysia B2B sectors</span>
          </button>
          {SECTORS.map((sec) => {
            const selected = initialQuery.sector === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() =>
                  pushQuery({
                    ...initialQuery,
                    category: undefined,
                    sector: selected ? undefined : (sec.id as SectorId),
                  })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                  selected ? "bg-forest text-ivory" : "text-ink hover:bg-ivory-deep",
                )}
              >
                <span className="truncate">{sec.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price & Quantity numeric form */}
      <form onSubmit={applyNumericFilters} className="space-y-4 border-t border-line pt-5">
        <div>
          <h3 className="rv-eyebrow mb-2.5">Price / indicative range (MYR)</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="filter-min-price" className="sr-only">
                Minimum price in MYR
              </label>
              <input
                id="filter-min-price"
                type="number"
                min={0}
                step={50}
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                placeholder="Min RM"
                className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-xs text-ink tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="filter-max-price" className="sr-only">
                Maximum price in MYR
              </label>
              <input
                id="filter-max-price"
                type="number"
                min={0}
                step={50}
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                placeholder="Max RM"
                className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-xs text-ink tabular-nums"
              />
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: "≤ RM 500", min: undefined, max: 500 },
              { label: "≤ RM 2,000", min: undefined, max: 2000 },
              { label: "≥ RM 3,000", min: 3000, max: undefined },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setMinPriceInput(preset.min !== undefined ? String(preset.min) : "");
                  setMaxPriceInput(preset.max !== undefined ? String(preset.max) : "");
                  pushQuery({
                    ...initialQuery,
                    minPrice: preset.min,
                    maxPrice: preset.max,
                  });
                }}
                className="rounded border border-line bg-surface px-2 py-0.5 text-[11px] text-muted hover:border-forest hover:text-ink"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="filter-min-qty" className="rv-eyebrow mb-2 block">
            Ready-lot minimum quantity
          </label>
          <div className="flex gap-2">
            <input
              id="filter-min-qty"
              type="number"
              min={1}
              value={minQtyInput}
              onChange={(e) => setMinQtyInput(e.target.value)}
              placeholder="e.g. 6 units"
              className="h-9 flex-1 rounded-lg border border-line bg-surface px-2.5 text-xs text-ink tabular-nums"
            />
            <button
              type="submit"
              className="h-9 rounded-lg border border-forest bg-ivory px-3 text-xs font-semibold text-forest hover:bg-forest hover:text-ivory"
            >
              Apply
            </button>
          </div>
        </div>
      </form>

      {/* Ready-Lot Condition & Klang Valley Areas */}
      <div className="border-t border-line pt-5">
        <h3 className="rv-eyebrow mb-2.5">Ready-lot condition</h3>
        <div className="space-y-1.5">
          {CONDITION_ORDER.map((cond) => {
            const checked = (initialQuery.conditions ?? []).includes(cond);
            return (
              <label key={cond} className="flex cursor-pointer items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    pushQuery({
                      ...initialQuery,
                      conditions: toggleArrayItem<ReportedCondition>(
                        initialQuery.conditions,
                        cond,
                      ),
                    })
                  }
                  className="h-4 w-4 rounded accent-forest"
                />
                <span>{CONDITIONS[cond].label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <h3 className="rv-eyebrow mb-2.5">Ready-lot Klang Valley area</h3>
        <div className="space-y-1.5">
          {AREAS.map((area) => {
            const checked = (initialQuery.areas ?? []).includes(area);
            return (
              <label key={area} className="flex cursor-pointer items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    pushQuery({
                      ...initialQuery,
                      areas: toggleArrayItem<Area>(initialQuery.areas, area),
                    })
                  }
                  className="h-4 w-4 rounded accent-forest"
                />
                <span>{area}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <h3 className="rv-eyebrow mb-2.5">Ready-lot evidence</h3>
        <div className="space-y-2">
          <select
            aria-label="Filter by availability status"
            value={initialQuery.availability ?? ""}
            onChange={(e) =>
              pushQuery({
                ...initialQuery,
                availability: (e.target.value || undefined) as AvailabilityStatus | undefined,
              })
            }
            className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-xs text-ink"
          >
            <option value="">All availability states</option>
            <option value="reported-available">Reported available</option>
            <option value="awaiting-confirmation">Awaiting confirmation</option>
          </select>

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-ink">
            <input
              type="checkbox"
              checked={Boolean(initialQuery.inspectedOnly)}
              onChange={(e) =>
                pushQuery({
                  ...initialQuery,
                  inspectedOnly: e.target.checked ? true : undefined,
                })
              }
              className="h-4 w-4 rounded accent-forest"
            />
            <span>Independently inspected only</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="rv-container py-8 lg:py-12">
      {/* Header & Two-Tier Switcher */}
      <div className="border-b border-line pb-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="rv-eyebrow">
              All-Malaysia Two-Tier B2B Catalog · {allListings.length} Ready Lots +{" "}
              {totalReferenceCount} On-Demand References
            </p>
            <h1 className="rv-section-heading mt-1.5 text-ink">
              Malaysia commercial equipment marketplace
            </h1>
          </div>

          {/* Two-Tier Segmented Switcher */}
          <div
            role="tablist"
            aria-label="Catalog fulfillment tier"
            className="inline-flex flex-wrap rounded-xl border border-line bg-surface p-1 text-xs font-medium"
          >
            {(
              [
                { id: "all", label: `All Malaysia B2B (${totalMatches})` },
                { id: "ready-lot", label: `Ready-to-Inspect (${readyResults.length})` },
                { id: "on-demand-reference", label: `Sourced on Request (${referenceResults.length})` },
              ] as { id: "all" | CatalogTier; label: string }[]
            ).map((tab) => {
              const active = (initialQuery.tier ?? "all") === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => pushQuery({ ...initialQuery, tier: tab.id })}
                  className={cn(
                    "rounded-lg px-3 py-2 transition-colors",
                    active ? "bg-forest text-ivory" : "text-muted hover:text-ink",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search + Controls */}
        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
          <form onSubmit={handleKeywordSubmit} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <label htmlFor="mkt-search-input" className="sr-only">
                Search any commercial item in Malaysia
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="mkt-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search anything B2B — stainless worktable, 4-door chiller, kerusi, forklift, GN pan, chiller gasket…"
                className="h-11 w-full rounded-lg border border-line bg-surface pr-4 pl-10 text-sm text-ink placeholder:text-muted"
              />
            </div>
            <button
              type="submit"
              className="h-11 shrink-0 rounded-lg bg-forest px-5 text-sm font-medium text-ivory hover:bg-forest-hover"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 md:justify-end">
            <Dialog.Root open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-ink lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4 text-forest" aria-hidden="true" />
                  Filters
                  {activeChips.length > 0 && (
                    <span className="rounded-full bg-forest px-1.5 py-0.5 text-[10px] text-ivory tabular-nums">
                      {activeChips.length}
                    </span>
                  )}
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px]" />
                <Dialog.Content
                  aria-describedby={undefined}
                  className="fixed inset-y-0 left-0 z-50 flex w-full max-w-sm flex-col justify-between overflow-y-auto border-r border-line bg-ivory p-6 shadow-2xl"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between border-b border-line pb-3.5">
                      <Dialog.Title className="font-display text-lg font-semibold text-ink">
                        Filter Malaysia B2B
                      </Dialog.Title>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="Close filter drawer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </Dialog.Close>
                    </div>
                    {filterPanel}
                  </div>
                  <div className="mt-6 flex items-center gap-2 border-t border-line pt-4">
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="h-10 flex-1 rounded-lg border border-line bg-surface text-xs font-medium text-ink"
                    >
                      Reset all
                    </button>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="h-10 flex-1 rounded-lg bg-forest text-xs font-semibold text-ivory"
                      >
                        Show {totalMatches} result{totalMatches === 1 ? "" : "s"}
                      </button>
                    </Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>

            <div className="flex items-center gap-2">
              <label htmlFor="mkt-sort" className="text-xs text-muted">
                Sort
              </label>
              <select
                id="mkt-sort"
                value={initialQuery.sort ?? "relevance"}
                onChange={(e) =>
                  pushQuery({ ...initialQuery, sort: e.target.value as SortOption })
                }
                className="h-11 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink"
              >
                <option value="relevance">Relevance</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="quantity-desc">Lot quantity: High → Low</option>
                <option value="updated-desc">Recently updated</option>
              </select>

              <div
                role="group"
                aria-label="Listing layout"
                className="inline-flex h-11 items-center rounded-lg border border-line bg-surface p-1"
              >
                <button
                  type="button"
                  aria-pressed={initialQuery.view !== "list"}
                  aria-label="Grid view"
                  onClick={() => pushQuery({ ...initialQuery, view: "grid" })}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                    initialQuery.view !== "list"
                      ? "bg-forest text-ivory"
                      : "text-muted hover:text-ink",
                  )}
                >
                  <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-pressed={initialQuery.view === "list"}
                  aria-label="List view"
                  onClick={() => pushQuery({ ...initialQuery, view: "list" })}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                    initialQuery.view === "list"
                      ? "bg-forest text-ivory"
                      : "text-muted hover:text-ink",
                  )}
                >
                  <List className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">Active filters:</span>
            {activeChips.map((chip) => (
              <span
                key={chip.key}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-surface px-3 py-1 text-xs font-medium text-ink"
              >
                {chip.label}
                <button
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Remove filter ${chip.label}`}
                  className="text-muted hover:text-forest"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-forest underline underline-offset-4 hover:text-forest-hover"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Main 12-column Marketplace Body */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside aria-label="Marketplace filters" className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-xl border border-line bg-surface/70 p-5">
            {filterPanel}
          </div>
        </aside>

        <div
          className={cn(
            "space-y-12 lg:col-span-9 transition-opacity duration-150",
            isPending && "opacity-60",
          )}
        >
          {/* ZERO-DEAD-END CUSTOM SOURCING BANNER (always shown when searching or 0 matches) */}
          {(initialQuery.q || totalMatches === 0) && (
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-forest bg-forest p-5 text-ivory sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-sage">
                  <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Zero Dead Ends · Yes Sales Malaysia Sourcing Desk
                </p>
                <h2 className="mt-1 font-display text-xl font-medium">
                  {initialQuery.q
                    ? `Want us to source “${initialQuery.q}” across Malaysia?`
                    : "Looking for something specific not listed below?"}
                </h2>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-ivory/80">
                  Whether it is one small replacement part or a full outlet clearance anywhere in
                  Malaysia, submit a quote request and our team will locate real options within
                  24–72 hours.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                {totalMatches === 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="h-10 rounded-lg border border-ivory/30 px-4 text-xs font-medium text-ivory hover:border-ivory"
                  >
                    Reset filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openCustomSourcing(initialQuery.q)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-ivory px-4 text-xs font-semibold text-forest hover:bg-sage"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Source this for me
                </button>
              </div>
            </div>
          )}

          {/* TIER 1: READY-TO-INSPECT LOTS */}
          {readyResults.length > 0 && (
            <section aria-labelledby="tier1-heading">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                <div>
                  <span className="rv-eyebrow text-forest">Tier 1 · Asset Passports</span>
                  <h2 id="tier1-heading" className="font-display text-xl font-medium text-ink">
                    Ready-to-Inspect Demonstration Lots ({readyResults.length})
                  </h2>
                </div>
                <span className="text-xs text-muted">
                  Authorized seller disclosures · Klang Valley
                </span>
              </div>

              {initialQuery.view === "list" ? (
                <div className="space-y-4">
                  {readyResults.map((listing, idx) => (
                    <ProductCard
                      key={listing.id}
                      listing={listing}
                      variant="list"
                      priority={idx < 3}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {readyResults.map((listing, idx) => (
                    <ProductCard
                      key={listing.id}
                      listing={listing}
                      variant="grid"
                      priority={idx < 6}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TIER 2: ALL-MALAYSIA ON-DEMAND SOURCING CATALOG */}
          {referenceResults.length > 0 && (
            <section aria-labelledby="tier2-heading">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                <div>
                  <span className="rv-eyebrow text-status-pending-fg">
                    Tier 2 · Sourced on Request (Not Warehouse Stock)
                  </span>
                  <h2 id="tier2-heading" className="font-display text-xl font-medium text-ink">
                    Malaysia On-Demand Sourcing Reference Catalog ({referenceResults.length})
                  </h2>
                </div>
                <span className="text-xs text-muted">
                  Click Request Quote to trigger Yes Sales sourcing (24–72h)
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {referenceResults.map((item) => (
                  <ReferenceCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Recently Viewed Equipment */}
      {recentListings.length > 0 && (
        <section className="mt-16 border-t border-line pt-10">
          <div className="mb-6">
            <p className="rv-eyebrow">Browser session</p>
            <h2 className="mt-1 font-display text-xl font-medium text-ink">
              Recently viewed Ready Lots
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentListings.map((item) => (
              <ProductCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
