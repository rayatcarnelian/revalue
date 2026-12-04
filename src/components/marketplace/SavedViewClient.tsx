"use client";

import Link from "next/link";
import type { PublicListing } from "@/domain/types";
import { formatDate } from "@/domain/format";
import { ProductCard } from "./ProductCard";
import { useTray } from "@/components/providers/TrayProvider";

export function SavedViewClient({ allListings }: { allListings: PublicListing[] }) {
  const { hydrated, savedIds, clearSaved, inquiries } = useTray();

  const savedListings = hydrated
    ? savedIds
        .map((id) => allListings.find((l) => l.id === id))
        .filter((l): l is PublicListing => Boolean(l))
    : [];

  return (
    <div className="rv-container py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
        <div>
          <p className="rv-eyebrow">Browser-local shortlist</p>
          <h1 className="rv-section-heading mt-1.5 text-ink">Saved equipment</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Saved demonstration assets persist locally in this browser so you can shortlist lots
            before requesting inspections or quotations.
          </p>
        </div>
        {savedListings.length > 0 && (
          <button
            type="button"
            onClick={clearSaved}
            className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-muted hover:border-forest hover:text-ink"
          >
            Clear saved list
          </button>
        )}
      </div>

      {savedListings.length === 0 ? (
        <div className="mt-10 rounded-xl border border-line bg-surface p-10 text-center">
          <p className="rv-eyebrow">Shortlist empty</p>
          <h2 className="mt-2 font-display text-2xl font-medium text-ink">
            You have not saved any demonstration assets yet.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Use the Save control on any equipment card or detail page to organize candidates here.
          </p>
          <Link
            href="/marketplace"
            className="mt-6 inline-flex h-11 items-center rounded-lg bg-forest px-5 text-xs font-semibold text-ivory hover:bg-forest-hover"
          >
            Explore marketplace →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {savedListings.map((item) => (
            <ProductCard key={item.id} listing={item} />
          ))}
        </div>
      )}

      {/* Local simulated buyer journey history */}
      {hydrated && inquiries.length > 0 && (
        <section className="mt-16 border-t border-line pt-10">
          <p className="rv-eyebrow">Local session inquiries</p>
          <h2 className="mt-1 font-display text-xl font-medium text-ink">
            Simulated buyer journey records
          </h2>
          <div className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold text-ink">{inq.id}</span>
                  <span className="mx-2 text-muted">·</span>
                  <span className="font-medium text-ink">{inq.subjectTitle}</span>
                </div>
                <div className="flex items-center gap-3 text-muted">
                  <span className="rounded-md border border-line bg-ivory px-2 py-0.5 capitalize text-ink">
                    {inq.kind.replace("-", " ")}
                  </span>
                  <span>{formatDate(inq.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
