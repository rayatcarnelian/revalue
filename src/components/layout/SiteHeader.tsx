"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  Menu,
  Scale,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { SECTORS } from "@/domain/vocabulary";
import { cn } from "@/lib/cn";
import { useTray } from "@/components/providers/TrayProvider";

const PRIMARY_LINKS = [
  { href: "/marketplace", label: "Explore marketplace" },
  { href: "/kit-builder", label: "AI Kit Builder" },
  { href: "/clearances", label: "Clearances" },
  { href: "/sell", label: "Sell" },
  { href: "/source", label: "Source" },
  { href: "/dealers", label: "Dealers" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { hydrated, savedIds, compareIds, basket, setBasketOpen } = useTray();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [query, setQuery] = useState("");

  if (pathname?.startsWith("/yes-sales")) return null;

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/marketplace?q=${encodeURIComponent(trimmed)}` : "/marketplace");
  }

  const savedCount = hydrated ? savedIds.length : 0;
  const compareCount = hydrated ? compareIds.length : 0;
  const basketCount = hydrated ? basket.length : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur-md">
      {/* Honest pre-launch status strip */}
      <div className="border-b border-line bg-forest text-ivory">
        <div className="rv-container flex min-h-8 items-center justify-between gap-4 py-1 text-[11px] tracking-wide">
          <p className="truncate text-ivory/90">
            <span className="font-semibold text-sage">PRE-LAUNCH PROTOTYPE</span>
            <span className="mx-2 text-ivory/40" aria-hidden="true">
              ·
            </span>
            All-Malaysia B2B Equipment Recovery &amp; On-Demand Sourcing — Fictional demonstration data.
          </p>
          <Link
            href="/yes-sales"
            className="hidden shrink-0 items-center gap-1 font-medium text-sage transition-colors hover:text-white sm:inline-flex"
          >
            Yes Sales Desk
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Main Global Navigation */}
      <div className="rv-container flex h-16 items-center justify-between gap-3 lg:h-[72px]">
        <div className="flex items-center gap-5 xl:gap-7">
          <Link
            href="/"
            className="shrink-0 font-display text-2xl font-semibold tracking-[-0.04em] text-forest"
            aria-label="ReValue home"
          >
            revalue<span className="text-muted">.</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-4 whitespace-nowrap lg:flex xl:gap-5">
            <Link
              href="/marketplace"
              className={cn(
                "text-sm font-medium transition-colors hover:text-forest",
                pathname === "/marketplace" ? "text-forest underline underline-offset-8" : "text-ink/85",
              )}
            >
              Explore marketplace
            </Link>

            {/* 10-Sector Categories popover */}
            <div
              className="relative"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                type="button"
                aria-expanded={catOpen}
                aria-haspopup="true"
                onClick={() => setCatOpen((o) => !o)}
                className="inline-flex items-center gap-1 text-sm font-medium text-ink/85 transition-colors hover:text-forest"
              >
                All 10 Sectors
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-muted transition-transform duration-150",
                    catOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>

              {catOpen && (
                <div className="absolute top-full left-0 pt-3">
                  <div className="w-[620px] rounded-xl border border-line bg-surface p-5 shadow-2xl">
                    <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                      <span className="rv-eyebrow">All-Malaysia B2B Commercial Sectors</span>
                      <Link
                        href="/marketplace"
                        onClick={() => setCatOpen(false)}
                        className="text-xs font-semibold text-forest hover:underline"
                      >
                        Browse full 2-tier catalog →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {SECTORS.map((sec) => (
                        <Link
                          key={sec.id}
                          href={`/marketplace?sector=${sec.id}`}
                          onClick={() => setCatOpen(false)}
                          className="group rounded-lg border border-transparent p-2.5 transition-colors hover:border-line hover:bg-ivory"
                        >
                          <p className="font-display text-xs font-semibold text-ink group-hover:text-forest">
                            {sec.label}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">
                            {sec.typicalExamples.join(" · ")}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {PRIMARY_LINKS.slice(1).map((item) => {
              const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-forest",
                    active ? "text-forest underline underline-offset-8" : "text-ink/85",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right utility actions: Search, Compare, Saved, Quote Basket, Mobile Menu */}
        <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            aria-controls="global-search-bar"
            aria-label="Search B2B equipment"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-line-strong"
          >
            <Search className="h-4 w-4 text-muted" aria-hidden="true" />
            <span className="hidden xl:inline text-muted">Search anything…</span>
          </button>

          {compareCount > 0 && (
            <Link
              href="/compare"
              aria-label={`Compare equipment (${compareCount} selected)`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink transition-colors hover:border-line-strong"
            >
              <Scale className="h-4 w-4 text-forest" aria-hidden="true" />
              <span className="tabular-nums">{compareCount}</span>
            </Link>
          )}

          <Link
            href="/saved"
            aria-label={`Saved equipment (${savedCount} saved)`}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors sm:px-3",
              pathname === "/saved"
                ? "border-forest bg-forest text-ivory"
                : "border-line bg-surface text-ink hover:border-line-strong",
            )}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Saved</span>
            {savedCount > 0 && (
              <span
                className={cn(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-semibold tabular-nums",
                  pathname === "/saved" ? "bg-ivory text-forest" : "bg-forest text-ivory",
                )}
              >
                {savedCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setBasketOpen(true)}
            aria-label={`Open Quote Basket (${basketCount} items)`}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-forest px-3 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Quote Basket</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ivory/20 px-1 text-[11px] font-semibold tabular-nums">
              {basketCount}
            </span>
          </button>

          {/* Mobile Drawer Trigger */}
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px]" />
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col justify-between border-l border-line bg-ivory p-6 shadow-2xl"
              >
                <div className="overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-line pb-4">
                    <Dialog.Title className="font-display text-xl font-semibold tracking-tight text-forest">
                      revalue<span className="text-muted">.</span>
                    </Dialog.Title>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close navigation menu"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <form onSubmit={handleSearchSubmit} className="mt-5">
                    <label htmlFor="mobile-nav-search" className="sr-only">
                      Search Malaysia B2B equipment
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="mobile-nav-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Chillers, chairs, forklifts, GN pans…"
                        className="h-11 flex-1 rounded-lg border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-muted"
                      />
                      <button
                        type="submit"
                        className="h-11 rounded-lg bg-forest px-4 text-sm font-medium text-ivory"
                      >
                        Go
                      </button>
                    </div>
                  </form>

                  <nav aria-label="Mobile primary" className="mt-5 flex flex-col divide-y divide-line">
                    {PRIMARY_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="py-3 font-display text-base font-medium text-ink hover:text-forest"
                      >
                        {item.label}
                      </Link>
                    ))}
                    <Link
                      href="/saved"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between py-3 font-display text-base font-medium text-ink"
                    >
                      <span>Saved equipment</span>
                      <span className="rounded-full bg-forest px-2 py-0.5 text-xs text-ivory tabular-nums">
                        {savedCount}
                      </span>
                    </Link>
                  </nav>

                  <div className="mt-5">
                    <p className="rv-eyebrow mb-2">All 10 Malaysia B2B Sectors</p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {SECTORS.map((sec) => (
                        <Link
                          key={sec.id}
                          href={`/marketplace?sector=${sec.id}`}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink hover:border-forest"
                        >
                          {sec.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-line pt-4 text-xs text-muted">
                  <Link
                    href="/yes-sales"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
                  >
                    Open Yes Sales Sourcing Desk
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>

      {/* Expandable quick search bar */}
      {searchOpen && (
        <div id="global-search-bar" className="border-t border-line bg-surface py-3.5">
          <div className="rv-container">
            <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="header-search-input" className="sr-only">
                Search any B2B equipment in Malaysia
              </label>
              <div className="relative min-w-[240px] flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="header-search-input"
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search ANYTHING commercial in Malaysia — worktables, 4-door chiller, forklift, GN pans, gaskets…"
                  className="h-11 w-full rounded-lg border border-line bg-ivory pr-4 pl-10 text-sm text-ink placeholder:text-muted"
                />
              </div>
              <button
                type="submit"
                className="h-11 rounded-lg bg-forest px-5 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover"
              >
                Search Malaysia B2B
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="h-11 rounded-lg border border-line px-3 text-xs font-medium text-muted hover:text-ink"
              >
                Cancel
              </button>
            </form>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span>Popular Malaysia searches:</span>
              {[
                "stainless worktable",
                "4-door chiller",
                "espresso machine",
                "pallet jack",
                "GN pans",
                "chiller gasket",
              ].map((term) => (
                <Link
                  key={term}
                  href={`/marketplace?q=${encodeURIComponent(term)}`}
                  onClick={() => setSearchOpen(false)}
                  className="rounded-md border border-line bg-ivory px-2 py-0.5 text-ink hover:border-forest"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
