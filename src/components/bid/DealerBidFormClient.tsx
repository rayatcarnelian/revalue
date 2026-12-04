"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import type { ReportedCondition } from "@/domain/types";
import { CONDITIONS, CONDITION_ORDER } from "@/domain/vocabulary";
import { formatMyr } from "@/domain/format";

export function DealerBidFormClient({
  bidRoomId,
  isOpen,
}: {
  bidRoomId: string;
  isOpen: boolean;
}) {
  const [dealerName, setDealerName] = useState("");
  const [dealerArea, setDealerArea] = useState("");
  const [wholesalePriceMyr, setWholesalePriceMyr] = useState("");
  const [turnaroundDays, setTurnaroundDays] = useState("2");
  const [includesTransport, setIncludesTransport] = useState(true);
  const [conditionClaim, setConditionClaim] = useState<ReportedCondition>("good");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedBid, setSubmittedBid] = useState<{ id: string; wholesalePriceMyr: number } | null>(
    null,
  );

  if (!isOpen) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 text-center text-sm text-muted">
        This Blind Multi-Dealer Bid Room is no longer accepting new bids.
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/bid-rooms/${encodeURIComponent(bidRoomId)}/bids`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dealerName,
          dealerArea,
          wholesalePriceMyr: Number(wholesalePriceMyr),
          turnaroundDays: Number(turnaroundDays),
          includesTransport,
          conditionClaim,
          notes,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        bid?: { id: string; wholesalePriceMyr: number };
      };
      if (!res.ok || !data.ok || !data.bid) {
        setError(data.error ?? "Please verify all required bid fields.");
        setSubmitting(false);
        return;
      }
      setSubmittedBid(data.bid);
    } catch {
      setError("Network error while submitting blind bid.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedBid) {
    return (
      <div className="rounded-xl border border-emerald-900/20 bg-status-verified-bg p-6 text-status-verified-fg">
        <div className="flex items-center gap-2 font-display text-lg font-medium">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Blind wholesale bid {submittedBid.id} sealed ({formatMyr(submittedBid.wholesalePriceMyr)})
        </div>
        <p className="mt-2 text-xs leading-relaxed">
          Your bid is now ranked confidentially inside Yes Sales. Competing dealers cannot see your
          price, and buyer contact details are released only upon written award.
        </p>
        <div className="mt-4">
          <Link
            href="/yes-sales"
            className="inline-flex h-10 items-center rounded-lg bg-forest px-4 text-xs font-semibold text-ivory hover:bg-forest-hover"
          >
            Inspect live bid ranking in Yes Sales →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-line-strong bg-surface p-6 shadow-[var(--shadow-subtle)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <h2 className="font-display text-lg font-medium text-ink">
          Submit confidential wholesale bid
        </h2>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-forest">
          <ShieldCheck className="h-3.5 w-3.5" /> Blind auction · Competing bids hidden
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-900/25 bg-status-caution-bg px-3.5 py-2.5 text-xs font-medium text-status-caution-fg"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="bid-dealer" className="block text-xs font-medium text-ink">
            Dealer / Supplier business name *
          </label>
          <input
            id="bid-dealer"
            type="text"
            required
            value={dealerName}
            onChange={(e) => setDealerName(e.target.value)}
            placeholder="e.g. Jaya Stainless Buyback (Demo)"
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          />
        </div>
        <div>
          <label htmlFor="bid-area" className="block text-xs font-medium text-ink">
            Stock location / showroom area *
          </label>
          <input
            id="bid-area"
            type="text"
            required
            value={dealerArea}
            onChange={(e) => setDealerArea(e.target.value)}
            placeholder="e.g. Puchong, Selangor"
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div>
          <label htmlFor="bid-price" className="block text-xs font-medium text-ink">
            Wholesale supply price (MYR) *
          </label>
          <input
            id="bid-price"
            type="number"
            min={20}
            step={50}
            required
            value={wholesalePriceMyr}
            onChange={(e) => setWholesalePriceMyr(e.target.value)}
            placeholder="e.g. 3450"
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm font-semibold text-ink tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="bid-days" className="block text-xs font-medium text-ink">
            Days ready for inspection *
          </label>
          <input
            id="bid-days"
            type="number"
            min={1}
            max={60}
            value={turnaroundDays}
            onChange={(e) => setTurnaroundDays(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="bid-cond" className="block text-xs font-medium text-ink">
            Reported stock condition
          </label>
          <select
            id="bid-cond"
            value={conditionClaim}
            onChange={(e) => setConditionClaim(e.target.value as ReportedCondition)}
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          >
            {CONDITION_ORDER.map((c) => (
              <option key={c} value={c}>
                {CONDITIONS[c].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
        <input
          type="checkbox"
          checked={includesTransport}
          onChange={(e) => setIncludesTransport(e.target.checked)}
          className="h-4 w-4 accent-forest"
        />
        Includes own lorry delivery to buyer region
      </label>

      <div>
        <label htmlFor="bid-notes" className="block text-xs font-medium text-ink">
          Stock notes, measurements or test confirmation
        </label>
        <textarea
          id="bid-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Confirm dimensions, defects, warranty/testing if any…"
          className="mt-1 w-full rounded-lg border border-line bg-ivory p-3 text-sm text-ink"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="h-11 w-full rounded-lg bg-forest text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover disabled:opacity-60"
      >
        {submitting ? "Sealing wholesale bid…" : "Seal confidential dealer bid (Demo)"}
      </button>
    </form>
  );
}
