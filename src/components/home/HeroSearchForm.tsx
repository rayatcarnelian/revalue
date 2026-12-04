"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { MALAYSIA_REGIONS, SECTORS } from "@/domain/vocabulary";
import type { MalaysiaRegion, SectorId } from "@/domain/types";

export function HeroSearchForm() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sector, setSector] = useState<"" | SectorId>("");
  const [region, setRegion] = useState<"" | MalaysiaRegion>("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (sector) params.set("sector", sector);
    if (region) params.set("region", region);
    const qs = params.toString();
    router.push(qs ? `/marketplace?${qs}` : "/marketplace");
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search marketplace demonstration catalog"
      className="rounded-xl border border-line-strong bg-surface p-2 shadow-[var(--shadow-subtle)]"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="hero-search-q" className="sr-only">
            Search any commercial equipment across Malaysia
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="hero-search-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Stainless worktable, 4-door chiller, pallet jack, GN pans…"
            className="h-11 w-full rounded-lg bg-transparent pr-3 pl-10 text-sm text-ink placeholder:text-muted focus:bg-ivory"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:border-l sm:border-line sm:pl-2">
          <div>
            <label htmlFor="hero-search-sector" className="sr-only">
              Filter by B2B sector
            </label>
            <select
              id="hero-search-sector"
              value={sector}
              onChange={(e) => setSector(e.target.value as "" | SectorId)}
              className="h-11 w-full rounded-lg bg-ivory px-2.5 text-xs font-medium text-ink sm:w-36"
            >
              <option value="">All 10 sectors</option>
              {SECTORS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortLabel}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="hero-search-region" className="sr-only">
              Filter by Malaysian region
            </label>
            <select
              id="hero-search-region"
              value={region}
              onChange={(e) => setRegion(e.target.value as "" | MalaysiaRegion)}
              className="h-11 w-full rounded-lg bg-ivory px-2.5 text-xs font-medium text-ink sm:w-36"
            >
              <option value="">All Malaysia</option>
              {MALAYSIA_REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label.split(" (")[0]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="h-11 shrink-0 rounded-lg bg-forest px-5 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover"
        >
          Search
        </button>
      </div>
    </form>
  );
}
