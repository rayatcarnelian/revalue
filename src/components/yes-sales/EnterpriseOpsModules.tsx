"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Gavel,
  Plus,
  Users,
  Zap,
} from "lucide-react";
import type { MalaysiaRegion, SectorId } from "@/domain/types";
import { MALAYSIA_REGIONS, REGION_LABEL, SECTORS } from "@/domain/vocabulary";
import { formatMyr } from "@/domain/format";
import { computeHeadcountLeverage } from "@/domain/ai-engine/market-index";
import { computeSlaAutopilotAlerts } from "@/domain/ai-engine/deal-automation";
import type { ModuleActionRunner } from "./types";

/* ========================================================================== */
/* BLIND MULTI-DEALER REVERSE-BID ROOMS                                       */
/* ========================================================================== */

export function BidRoomsModule({
  snapshot,
  actor,
  dark,
  busy,
  runAction,
  navigate,
  publicReValueUrl = "http://localhost:3000",
}: ModuleActionRunner & { publicReValueUrl?: string }) {
  const [selectedId, setSelectedId] = useState<string>(snapshot.bidRooms[0]?.id ?? "");
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [sector, setSector] = useState<SectorId>("kitchen-cold-chain");
  const [targetRegion, setTargetRegion] = useState<MalaysiaRegion>("klang-valley");
  const [targetQty, setTargetQty] = useState("1");
  const [buyerBudget, setBuyerBudget] = useState("4500");
  const [spec, setSpec] = useState("");
  const [buyerQuoteOverride, setBuyerQuoteOverride] = useState<Record<string, string>>({});
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const selected =
    snapshot.bidRooms.find((r) => r.id === selectedId) ?? snapshot.bidRooms[0] ?? null;

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 4 || spec.trim().length < 10) return;
    const ok = await runAction(
      {
        action: "create-bid-room",
        inquiryId: null,
        title,
        sector,
        targetRegion,
        targetQuantity: Number(targetQty) || 1,
        buyerBudgetMyr: buyerBudget.trim() ? Number(buyerBudget) : null,
        anonymizedSpec: spec,
        actor,
      },
      "Opened new Blind Multi-Dealer Bid Room.",
    );
    if (ok) {
      setCreating(false);
      setTitle("");
      setSpec("");
    }
  }

  async function copyDealerLink(roomId: string) {
    const url = `${publicReValueUrl.replace(/\/+$/, "")}/bid/${roomId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(roomId);
      setTimeout(() => setCopiedLink(null), 2000);
    } catch {
      // Ignore clipboard failure.
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#97B39B]">
            <Gavel className="h-3.5 w-3.5" /> Anti-Circumvention Sourcing Liquidity Engine
          </p>
          <h1 className={`mt-1 font-display text-xl font-medium ${textPrimary}`}>
            Blind Multi-Dealer Reverse-Bid Rooms ({snapshot.bidRooms.length})
          </h1>
          <p className={`text-xs ${textMuted}`}>
            Broadcast anonymized specs via zero-login dealer links (`/bid/[id]`). Competing dealers
            submit confidential wholesale prices without ever seeing buyer identity or rival bids.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="inline-flex h-9 items-center gap-1.5 rounded bg-forest px-3.5 text-xs font-semibold text-ivory hover:bg-forest-hover"
        >
          <Plus className="h-3.5 w-3.5" />
          {creating ? "Cancel" : "New Blind Bid Room"}
        </button>
      </div>

      {creating && (
        <form onSubmit={handleCreateRoom} className={`space-y-3 rounded-lg border p-4 text-xs ${cardBg}`}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bid room title (e.g. 2-Door Undercounter Chiller + 20 GN Pans)…"
              className={`h-9 rounded border px-3 sm:col-span-2 ${subtleBg} ${textPrimary}`}
            />
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as SectorId)}
              className={`h-9 rounded border px-2.5 ${subtleBg} ${textPrimary}`}
            >
              {SECTORS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortLabel}
                </option>
              ))}
            </select>
            <select
              value={targetRegion}
              onChange={(e) => setTargetRegion(e.target.value as MalaysiaRegion)}
              className={`h-9 rounded border px-2.5 ${subtleBg} ${textPrimary}`}
            >
              {MALAYSIA_REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label.split(" (")[0]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <input
              type="number"
              min={1}
              value={targetQty}
              onChange={(e) => setTargetQty(e.target.value)}
              placeholder="Qty"
              className={`h-9 rounded border px-3 tabular-nums ${subtleBg} ${textPrimary}`}
            />
            <input
              type="number"
              min={0}
              value={buyerBudget}
              onChange={(e) => setBuyerBudget(e.target.value)}
              placeholder="Private buyer ceiling (RM)"
              className={`h-9 rounded border px-3 tabular-nums ${subtleBg} ${textPrimary}`}
            />
            <div className="col-span-2 flex items-center text-[11px] text-amber-300">
              Private buyer budget is NEVER displayed on the public `/bid/[id]` dealer portal.
            </div>
          </div>

          <textarea
            rows={2}
            required
            value={spec}
            onChange={(e) => setSpec(e.target.value)}
            placeholder="Anonymized specification shown to dealers (dimensions, grade, turnaround — omit buyer company name & phone)…"
            className={`w-full rounded border p-2.5 ${subtleBg} ${textPrimary}`}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="h-9 rounded bg-forest px-4 font-semibold text-ivory"
            >
              Launch Blind Bid Room
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Room list */}
        <div className={`divide-y rounded-lg border xl:col-span-5 ${cardBg} ${dark ? "divide-white/10" : "divide-line"}`}>
          {snapshot.bidRooms.map((room) => {
            const isSel = selected?.id === room.id;
            const bestBid =
              room.bids.length > 0
                ? Math.min(...room.bids.map((b) => b.wholesalePriceMyr))
                : null;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setSelectedId(room.id)}
                className={`block w-full p-4 text-left text-xs transition-colors ${
                  isSel
                    ? dark
                      ? "bg-white/10"
                      : "bg-sage-tint/70"
                    : dark
                      ? "hover:bg-white/5"
                      : "hover:bg-ivory"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#97B39B]">{room.id}</span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      room.status === "awarded"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-amber-400/15 text-amber-300"
                    }`}
                  >
                    {room.status} · {room.bids.length} bid{room.bids.length === 1 ? "" : "s"}
                  </span>
                </div>
                <p className={`mt-1.5 font-medium ${textPrimary}`}>{room.title}</p>
                <div className={`mt-2 flex items-center justify-between text-[11px] ${textMuted}`}>
                  <span>{REGION_LABEL[room.targetRegion].split(" (")[0]}</span>
                  <span className="font-mono">
                    {bestBid !== null ? `Lowest: ${formatMyr(bestBid)}` : "Awaiting bids"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Room Bid Comparison & 1-Click Award */}
        {selected && (
          <div className={`space-y-4 rounded-lg border p-5 xl:col-span-7 ${cardBg}`}>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-current/10 pb-3.5">
              <div>
                <span className="font-mono text-xs font-semibold text-[#97B39B]">{selected.id}</span>
                <h2 className={`mt-0.5 font-display text-lg font-medium ${textPrimary}`}>
                  {selected.title}
                </h2>
                <p className={`mt-1 text-xs ${textMuted}`}>
                  Private buyer ceiling:{" "}
                  <strong className={textPrimary}>{formatMyr(selected.buyerBudgetMyr)}</strong> ·{" "}
                  {REGION_LABEL[selected.targetRegion]}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyDealerLink(selected.id)}
                  className={`inline-flex h-8 items-center gap-1 rounded border px-2.5 text-[11px] font-medium ${subtleBg} ${textPrimary}`}
                >
                  {copiedLink === selected.id ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedLink === selected.id ? "Link copied" : "Copy Dealer Bid Link"}
                </button>
                <a
                  href={`${publicReValueUrl.replace(/\/+$/, "")}/bid/${selected.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded bg-forest px-3 text-[11px] font-semibold text-ivory hover:bg-forest-hover"
                >
                  Open Dealer Portal
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>

            <p className={`rounded border p-3 text-xs leading-relaxed ${subtleBg} ${textMuted}`}>
              <strong className={textPrimary}>Anonymized spec sent to dealers:</strong>{" "}
              {selected.anonymizedSpec}
            </p>

            {/* Ranked Competing Wholesale Bids */}
            <div>
              <h3 className={`mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#97B39B]`}>
                Confidential Bids Ranked by Margin ({selected.bids.length})
              </h3>
              {selected.bids.length === 0 ? (
                <div className={`rounded border p-6 text-center text-xs ${subtleBg} ${textMuted}`}>
                  No dealer bids yet. Open the live Dealer Portal link above to submit a test
                  wholesale bid!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {[...selected.bids]
                    .sort((a, b) => a.wholesalePriceMyr - b.wholesalePriceMyr)
                    .map((bid, rank) => {
                      const buyerQuote = Number(
                        buyerQuoteOverride[bid.id] ??
                          selected.buyerBudgetMyr ??
                          Math.round(bid.wholesalePriceMyr * 1.15),
                      );
                      const netSpread = Math.max(0, buyerQuote - bid.wholesalePriceMyr);
                      const marginPct =
                        buyerQuote > 0 ? Math.round((netSpread / buyerQuote) * 100) : 0;
                      const isWinner = selected.awardedBidId === bid.id;

                      return (
                        <div
                          key={bid.id}
                          className={`rounded-md border p-3.5 text-xs ${
                            isWinner
                              ? "border-emerald-500/40 bg-emerald-500/10"
                              : subtleBg
                          }`}
                        >
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[10px] font-semibold text-[#97B39B]">
                                  #{rank + 1} · {bid.id}
                                </span>
                                <span className={`font-semibold ${textPrimary}`}>
                                  {bid.dealerName}
                                </span>
                                {bid.includesTransport && (
                                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-400">
                                    Lorry included
                                  </span>
                                )}
                              </div>
                              <p className={`mt-0.5 text-[11px] ${textMuted}`}>
                                {bid.dealerArea} · Ready in {bid.turnaroundDays} day(s) · Claimed:{" "}
                                {bid.conditionClaim}
                              </p>
                              {bid.notes && (
                                <p className={`mt-1 text-[11px] italic ${textMuted}`}>{bid.notes}</p>
                              )}
                            </div>

                            <div className="shrink-0 sm:text-right">
                              <span className={`block font-mono text-base font-semibold ${textPrimary}`}>
                                {formatMyr(bid.wholesalePriceMyr)}
                              </span>
                              <span className="font-mono text-[11px] text-emerald-400">
                                Net spread: +{formatMyr(netSpread)} ({marginPct}%)
                              </span>
                            </div>
                          </div>

                          {selected.status === "open" ? (
                            <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-current/10 pt-2.5">
                              <label className={`text-[11px] ${textMuted}`}>
                                Quote to buyer (RM):
                                <input
                                  type="number"
                                  value={
                                    buyerQuoteOverride[bid.id] ??
                                    String(
                                      selected.buyerBudgetMyr ??
                                        Math.round(bid.wholesalePriceMyr * 1.15),
                                    )
                                  }
                                  onChange={(e) =>
                                    setBuyerQuoteOverride((prev) => ({
                                      ...prev,
                                      [bid.id]: e.target.value,
                                    }))
                                  }
                                  className={`ml-1.5 h-7 w-24 rounded border px-2 font-mono text-xs tabular-nums ${cardBg} ${textPrimary}`}
                                />
                              </label>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={async () => {
                                  const ok = await runAction(
                                    {
                                      action: "award-bid",
                                      bidRoomId: selected.id,
                                      bidId: bid.id,
                                      buyerQuoteMyr: buyerQuote,
                                      actor,
                                    },
                                    `Awarded ${bid.dealerName} → Deal & Quotation Approval created.`,
                                  );
                                  if (ok) navigate("approvals");
                                }}
                                className="inline-flex h-7 items-center gap-1 rounded bg-emerald-700 px-3 text-[11px] font-semibold text-white hover:bg-emerald-600"
                              >
                                <Award className="h-3.5 w-3.5" /> Award &amp; Create Deal
                              </button>
                            </div>
                          ) : (
                            isWinner && (
                              <p className="mt-2 font-semibold text-emerald-400">
                                Awarded winning dealer bid
                              </p>
                            )
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* ZERO-DROP SLA AUTOPILOT + HEADCOUNT-REPLACEMENT LEVERAGE OS                */
/* ========================================================================== */

export function AutopilotModule({
  snapshot,
  actor,
  dark,
  busy,
  runAction,
  navigate,
}: ModuleActionRunner) {
  const [monthlyDeals, setMonthlyDeals] = useState<number>(130);
  const leverage = computeHeadcountLeverage(monthlyDeals);

  const pendingApprovalsCount = snapshot.approvals.filter((a) => a.decision === "pending").length;
  const alerts = computeSlaAutopilotAlerts({
    inquiries: snapshot.inquiries,
    bidRooms: snapshot.bidRooms,
    deals: snapshot.deals,
    pendingApprovalsCount,
  });

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#97B39B]">
          <Zap className="h-3.5 w-3.5" /> Zero-Drop SLA Autopilot &amp; Headcount Compression OS
        </p>
        <h1 className={`mt-1 font-display text-xl font-medium ${textPrimary}`}>
          Run a 20-Person Brokerage Output with 2 Founders
        </h1>
        <p className={`text-xs ${textMuted}`}>
          Live SLA decay alerts paired with compliant opt-out follow-up drafts (approval-gated) and
          an operational headcount-compression calculator.
        </p>
      </div>

      {/* Headcount Replacement Leverage Calculator */}
      <section className={`rounded-lg border p-5 ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#97B39B]" />
            <h2 className={`font-display text-base font-medium ${textPrimary}`}>
              Illustrative Headcount Compression Simulator
            </h2>
          </div>
          <label className={`flex items-center gap-3 text-xs ${textMuted}`}>
            <span>
              Target volume: <strong className={textPrimary}>{monthlyDeals} deals / month</strong>
            </span>
            <input
              type="range"
              min={10}
              max={150}
              step={5}
              value={monthlyDeals}
              onChange={(e) => setMonthlyDeals(Number(e.target.value))}
              className="w-36 accent-emerald-500"
            />
          </label>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className={`rounded border p-3.5 text-xs ${subtleBg}`}>
            <dt className={textMuted}>Traditional Manual Brokerage</dt>
            <dd className={`mt-1 font-display text-2xl font-semibold tabular-nums ${textPrimary}`}>
              {leverage.traditionalStaffNeeded} staff
            </dd>
            <dd className={`mt-0.5 text-[11px] ${textMuted}`}>
              ~{leverage.hoursPerDealTraditional} hrs / deal
            </dd>
          </div>
          <div className={`rounded border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs`}>
            <dt className="text-emerald-300">With ReValue × Yes Sales</dt>
            <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-white">
              {leverage.revalueFoundersNeeded} operators
            </dd>
            <dd className="mt-0.5 text-[11px] text-emerald-200">
              ~{leverage.hoursPerDealRevalue} hrs / deal ({leverage.efficiencyMultiplier}× output)
            </dd>
          </div>
          <div className={`rounded border p-3.5 text-xs ${subtleBg}`}>
            <dt className={textMuted}>Hires Avoided</dt>
            <dd className={`mt-1 font-display text-2xl font-semibold tabular-nums text-[#97B39B]`}>
              {leverage.staffAvoided} roles
            </dd>
            <dd className={`mt-0.5 text-[11px] ${textMuted}`}>
              Sourcers, listers, SDRs &amp; contract clerks
            </dd>
          </div>
          <div className={`rounded border p-3.5 text-xs ${subtleBg}`}>
            <dt className={textMuted}>Est. Annual MY Payroll Saved</dt>
            <dd className={`mt-1 font-display text-2xl font-semibold tabular-nums ${textPrimary}`}>
              {formatMyr(leverage.annualPayrollSavedMyr)}
            </dd>
            <dd className={`mt-0.5 text-[11px] ${textMuted}`}>
              Illustrative @ RM 4,800/mo loaded hire
            </dd>
          </div>
        </dl>
      </section>

      {/* Live Zero-Drop SLA Queue */}
      <section className={`rounded-lg border p-5 ${cardBg}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className={`text-xs font-semibold uppercase tracking-wider text-[#97B39B]`}>
            Prioritized Zero-Drop SLA Queue ({alerts.length} actionable items)
          </h2>
        </div>

        <div className="space-y-2.5">
          {alerts.map((al) => (
            <div
              key={al.id}
              className={`flex flex-col justify-between gap-3 rounded-md border p-3.5 text-xs sm:flex-row sm:items-center ${subtleBg}`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    al.severity === "urgent"
                      ? "text-red-400"
                      : al.severity === "action"
                        ? "text-amber-300"
                        : "text-[#97B39B]"
                  }`}
                />
                <div>
                  <p className={`font-semibold ${textPrimary}`}>{al.title}</p>
                  <p className={`mt-0.5 text-[11px] leading-relaxed ${textMuted}`}>{al.detail}</p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {al.cadenceDraft && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      const ok = await runAction(
                        {
                          action: "create-draft",
                          recipientType: "buyer",
                          recipientId: al.id,
                          channel: "whatsapp",
                          subject: al.cadenceDraft!.subject,
                          body: al.cadenceDraft!.body,
                          generatedBy: "template",
                          actor,
                        },
                        `Queued compliant follow-up draft into Approval Queue.`,
                      );
                      if (ok) navigate("approvals");
                    }}
                    className="h-8 rounded border border-[#97B39B]/40 px-2.5 text-[11px] font-semibold text-[#97B39B] hover:bg-white/10"
                  >
                    Queue Follow-Up Draft
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate(al.recommendedModule)}
                  className="h-8 rounded bg-forest px-3 text-[11px] font-semibold text-ivory hover:bg-forest-hover"
                >
                  Act now →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
