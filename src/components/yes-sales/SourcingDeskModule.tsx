"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, MessageSquarePlus, Search, X } from "lucide-react";
import type { Deal, Inquiry } from "@/domain/types";
import { REGION_LABEL, SECTOR_BY_ID } from "@/domain/vocabulary";
import { formatDate, formatMyr } from "@/domain/format";
import type { ModuleActionRunner } from "./types";

const INQUIRY_STATUSES: Inquiry["status"][] = [
  "submitted",
  "sourcing-hunt",
  "options-found",
  "review",
  "inspection",
  "offer",
  "collection",
  "completed",
  "closed",
];

export function SourcingDeskModule({
  snapshot,
  actor,
  dark,
  searchQuery,
  busy,
  runAction,
  navigate,
}: ModuleActionRunner) {
  const [selectedId, setSelectedId] = useState<string | null>(snapshot.inquiries[0]?.id ?? null);
  const [notesDraft, setNotesDraft] = useState<string>("");
  const [dealGross, setDealGross] = useState<string>("3500");
  const [dealFeePct, setDealFeePct] = useState<string>("8");
  const [dealRoute, setDealRoute] = useState<Deal["route"]>("sourcing");

  const filtered = snapshot.inquiries.filter((inq) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return `${inq.id} ${inq.businessName} ${inq.name} ${inq.message} ${inq.assetId ?? ""} ${inq.referenceId ?? ""}`
      .toLowerCase()
      .includes(q);
  });

  const selected = filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  function selectInquiry(inq: Inquiry) {
    setSelectedId(inq.id);
    setNotesDraft(inq.sourcingNotes ?? "");
    setDealGross(String(inq.budgetMaxMyr ?? 2500));
  }

  // Deterministic supply & dealer matcher for the currently selected buyer inquiry
  const matchedAssets = selected
    ? snapshot.assets
        .filter((a) => {
          if (selected.assetId && a.id === selected.assetId) return true;
          const words = `${selected.message} ${selected.referenceId ?? ""}`
            .toLowerCase()
            .split(/\s+/)
            .filter((w) => w.length >= 3);
          const hay = `${a.title} ${a.subtitle} ${a.tags.join(" ")}`.toLowerCase();
          return words.some((w) => hay.includes(w));
        })
        .slice(0, 4)
    : [];

  const matchedDealers = selected
    ? snapshot.partners
        .filter((p) => p.kind === "dealer")
        .sort((a, b) => {
          const regionHint = selected.region ? REGION_LABEL[selected.region].toLowerCase() : "";
          const aHit = a.coverage.some((c) => regionHint.includes(c.toLowerCase().split(" ")[0]!)) ? 1 : 0;
          const bHit = b.coverage.some((c) => regionHint.includes(c.toLowerCase().split(" ")[0]!)) ? 1 : 0;
          return bHit - aHit;
        })
    : [];

  async function draftDealerHunt(inq: Inquiry, dealerName: string, dealerId: string) {
    const itemLine =
      inq.basketItems && inq.basketItems.length > 0
        ? inq.basketItems.map((b) => `${b.title} (×${b.quantity})`).join(", ")
        : inq.assetId ?? inq.referenceId ?? inq.message.slice(0, 80);

    const ok = await runAction(
      {
        action: "create-draft",
        recipientType: "partner",
        recipientId: dealerId,
        channel: "whatsapp",
        subject: `Malaysia Sourcing Hunt (${inq.id}) — ${dealerName}`,
        body: `Hi ${dealerName}, we have a verified buyer inquiry (${inq.id}) in ${
          inq.region ? REGION_LABEL[inq.region] : "Malaysia"
        } looking for: ${itemLine}. Target budget: ${
          inq.budgetMaxMyr ? formatMyr(inq.budgetMaxMyr) : "Open to offers"
        }. Do you have matching stock available for inspection this week? (Draft requires human founder review before sending.)`,
        generatedBy: "template",
        actor,
      },
      `WhatsApp hunt draft queued for approval (${inq.id}).`,
    );
    if (ok) navigate("communications");
  }

  async function draftBuyerQuote(inq: Inquiry) {
    const ok = await runAction(
      {
        action: "create-draft",
        recipientType: "buyer",
        recipientId: inq.id,
        channel: inq.preferredContact === "email" ? "email" : "whatsapp",
        subject: `Sourcing Options & Indicative Quote (${inq.id}) — ${inq.businessName}`,
        body: `Hi ${inq.name} (${inq.businessName}), thank you for requesting a quote via ReValue (${inq.id}). We have shortlisted candidate equipment options matching your specification. All items remain subject to physical inspection and direct agreement on transport/collection terms. Would you like to schedule a viewing? (Template draft — requires human founder approval before sending.)`,
        generatedBy: "template",
        actor,
      },
      `Buyer quote draft created and sent to Approval Queue.`,
    );
    if (ok) navigate("approvals");
  }

  async function handleConvert(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const gross = Number(dealGross);
    const fee = Number(dealFeePct) / 100;
    if (!Number.isFinite(gross) || gross < 20) return;
    const ok = await runAction(
      {
        action: "convert-inquiry-to-deal",
        inquiryId: selected.id,
        route: dealRoute,
        grossValueMyr: gross,
        feeRate: Math.max(0.01, Math.min(0.4, fee)),
        actor,
      },
      `Converted ${selected.id} into active Deal & queued Quotation approval.`,
    );
    if (ok) navigate("deals");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
            Sourcing Desk &amp; Live Buyer Inquiries
          </h1>
          <p className={`text-xs ${textMuted}`}>
            Every Ready-Lot inquiry, Tier-2 On-Demand quote, custom Malaysia search and Quote Basket
            lands here for sourcing hunt, dealer routing and deal conversion.
          </p>
        </div>
        <span className="rounded border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-mono text-[11px] text-amber-300">
          {snapshot.inquiries.length} total tickets · Demo data
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className={`rounded-lg border p-10 text-center ${cardBg}`}>
          <Search className={`mx-auto h-6 w-6 ${textMuted}`} aria-hidden="true" />
          <p className={`mt-2 font-display text-base font-medium ${textPrimary}`}>
            No inquiries match your current search
          </p>
          <p className={`mt-1 text-xs ${textMuted}`}>
            Submit a quote request on the public marketplace or clear your workspace filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Left table of inquiries */}
          <div className={`overflow-x-auto rounded-lg border xl:col-span-6 ${cardBg}`}>
            <table className="w-full text-left text-xs">
              <thead className={`border-b ${dark ? "border-white/10 text-white/55" : "border-line text-muted"}`}>
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">Ticket</th>
                  <th className="px-3.5 py-2.5 font-medium">Buyer &amp; Request</th>
                  <th className="px-3.5 py-2.5 font-medium">Region</th>
                  <th className="px-3.5 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
                {filtered.map((inq) => {
                  const isSel = selected?.id === inq.id;
                  return (
                    <tr
                      key={inq.id}
                      onClick={() => selectInquiry(inq)}
                      className={`cursor-pointer transition-colors ${
                        isSel
                          ? dark
                            ? "bg-white/10"
                            : "bg-sage-tint/70"
                          : dark
                            ? "hover:bg-white/5"
                            : "hover:bg-ivory"
                      }`}
                    >
                      <td className="px-3.5 py-3 align-top">
                        <span className="font-mono font-semibold text-[#97B39B]">{inq.id}</span>
                        <span className={`mt-0.5 block text-[10px] ${textMuted}`}>
                          {formatDate(inq.createdAt)}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 align-top">
                        <p className={`font-medium ${textPrimary}`}>{inq.businessName}</p>
                        <p className={`mt-0.5 line-clamp-1 text-[11px] ${textMuted}`}>
                          {inq.assetId ?? inq.referenceId ?? inq.kind.replace("-", " ")} —{" "}
                          {inq.message}
                        </p>
                      </td>
                      <td className={`px-3.5 py-3 align-top text-[11px] ${textMuted}`}>
                        {inq.region ? REGION_LABEL[inq.region].split(" (")[0] : "Klang Valley"}
                      </td>
                      <td className="px-3.5 py-3 align-top">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-[10px] font-medium capitalize ${
                            dark
                              ? "border-white/15 bg-white/5 text-white/85"
                              : "border-line bg-ivory text-ink"
                          }`}
                        >
                          {inq.status.replace("-", " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Right Hunt-and-Quote Action Drawer */}
          {selected && (
            <div className={`space-y-4 rounded-lg border p-5 xl:col-span-6 ${cardBg}`}>
              <div className="flex items-start justify-between gap-3 border-b border-current/10 pb-3.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#97B39B]">
                      {selected.id}
                    </span>
                    <span className={`text-xs ${textMuted}`}>· {selected.kind}</span>
                    {selected.sector && (
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] ${subtleBg} ${textMuted}`}>
                        {SECTOR_BY_ID[selected.sector].shortLabel}
                      </span>
                    )}
                  </div>
                  <h2 className={`mt-1 font-display text-lg font-medium ${textPrimary}`}>
                    {selected.businessName} ({selected.name})
                  </h2>
                  <p className={`text-xs ${textMuted}`}>
                    {selected.email} · {selected.phone} · Prefer: {selected.preferredContact}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close detail selection"
                  onClick={() => setSelectedId(null)}
                  className={`rounded p-1 ${textMuted} hover:opacity-100`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Request details & attached Quote Basket */}
              <div className={`rounded-md border p-3.5 text-xs ${subtleBg}`}>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className={textMuted}>
                    Region:{" "}
                    <strong className={textPrimary}>
                      {selected.region ? REGION_LABEL[selected.region] : "Klang Valley"}
                    </strong>
                  </span>
                  <span className={textMuted}>
                    Budget ceiling:{" "}
                    <strong className={textPrimary}>
                      {selected.budgetMaxMyr ? formatMyr(selected.budgetMaxMyr) : "Not stated"}
                    </strong>
                  </span>
                </div>
                <p className={`mt-2 leading-relaxed ${textPrimary}`}>{selected.message}</p>

                {selected.basketItems && selected.basketItems.length > 0 && (
                  <div className="mt-3 border-t border-current/10 pt-2.5">
                    <p className={`font-semibold ${textPrimary}`}>
                      Quote Basket ({selected.basketItems.length} items)
                    </p>
                    <ul className="mt-1 space-y-1">
                      {selected.basketItems.map((b) => (
                        <li key={b.id} className={`flex justify-between ${textMuted}`}>
                          <span>
                            {b.id} · {b.title}
                          </span>
                          <span className="font-mono">×{b.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Status Progression & Private Notes */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="ys-inq-status" className={`text-xs font-medium ${textPrimary}`}>
                    Sourcing stage
                  </label>
                  <select
                    id="ys-inq-status"
                    disabled={busy}
                    value={selected.status}
                    onChange={(e) =>
                      runAction(
                        {
                          action: "update-inquiry",
                          inquiryId: selected.id,
                          status: e.target.value,
                          actor,
                        },
                        `Moved ${selected.id} to ${e.target.value}.`,
                      )
                    }
                    className={`h-8 rounded border px-2 text-xs ${subtleBg} ${textPrimary}`}
                  >
                    {INQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Private founder sourcing notes (dealers contacted, quotes received)…"
                    className={`h-9 flex-1 rounded border px-3 text-xs ${subtleBg} ${textPrimary}`}
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        {
                          action: "update-inquiry",
                          inquiryId: selected.id,
                          sourcingNotes: notesDraft,
                          actor,
                        },
                        "Sourcing notes saved.",
                      )
                    }
                    className="h-9 rounded bg-forest px-3 text-xs font-semibold text-ivory hover:bg-forest-hover"
                  >
                    Save note
                  </button>
                </div>
              </div>

              {/* Auto-matched Dealers & Inventory for the Hunt */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className={`rounded-md border p-3 text-xs ${subtleBg}`}>
                  <p className={`font-semibold ${textPrimary}`}>
                    Matched Dealers in Malaysia ({matchedDealers.length})
                  </p>
                  <ul className="mt-2 space-y-2">
                    {matchedDealers.slice(0, 3).map((d) => (
                      <li key={d.id} className="flex items-start justify-between gap-2">
                        <div>
                          <p className={`font-medium ${textPrimary}`}>{d.name.split(" (")[0]}</p>
                          <p className={`text-[10px] ${textMuted}`}>{d.coverage.join(", ")}</p>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => draftDealerHunt(selected, d.name, d.id)}
                          className="shrink-0 rounded border border-[#97B39B]/40 px-2 py-1 text-[10px] font-semibold text-[#97B39B] hover:bg-white/10"
                        >
                          Hunt WA
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`rounded-md border p-3 text-xs ${subtleBg}`}>
                  <p className={`font-semibold ${textPrimary}`}>
                    In-Catalog Matches ({matchedAssets.length})
                  </p>
                  {matchedAssets.length === 0 ? (
                    <p className={`mt-2 text-[11px] ${textMuted}`}>
                      No direct ready-lot match — use Matched Dealers on the left to source on
                      demand.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {matchedAssets.map((a) => (
                        <li key={a.id} className="flex items-center justify-between gap-2">
                          <span className={`truncate ${textPrimary}`}>
                            <span className="font-mono text-[#97B39B]">{a.id}</span> {a.title}
                          </span>
                          <span className={`shrink-0 font-mono ${textMuted}`}>
                            {formatMyr(a.askingPriceMyr)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* 1-Click Draft Buyer Quote + Convert to Deal */}
              <div className={`rounded-md border p-3.5 ${subtleBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-xs font-semibold ${textPrimary}`}>
                    Close the loop: Draft Quote or Convert to Deal
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => draftBuyerQuote(selected)}
                    className="inline-flex items-center gap-1.5 rounded border border-[#97B39B]/40 px-2.5 py-1 text-[11px] font-semibold text-[#97B39B] hover:bg-white/10"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    Draft buyer quote (Approval Gate)
                  </button>
                </div>

                {selected.assignedDealId ? (
                  <p className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Linked to Deal {selected.assignedDealId}
                  </p>
                ) : (
                  <form onSubmit={handleConvert} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <select
                      aria-label="Deal commercial route"
                      value={dealRoute}
                      onChange={(e) => setDealRoute(e.target.value as Deal["route"])}
                      className={`h-8 rounded border px-2 text-xs ${cardBg} ${textPrimary}`}
                    >
                      <option value="sourcing">Sourcing fee</option>
                      <option value="dealer-referral">Dealer referral</option>
                      <option value="managed-resale">Managed resale</option>
                    </select>
                    <input
                      type="number"
                      aria-label="Indicative gross value MYR"
                      value={dealGross}
                      onChange={(e) => setDealGross(e.target.value)}
                      placeholder="Gross RM"
                      className={`h-8 rounded border px-2 text-xs tabular-nums ${cardBg} ${textPrimary}`}
                    />
                    <input
                      type="number"
                      aria-label="Fee percentage"
                      value={dealFeePct}
                      onChange={(e) => setDealFeePct(e.target.value)}
                      placeholder="Fee %"
                      className={`h-8 rounded border px-2 text-xs tabular-nums ${cardBg} ${textPrimary}`}
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex h-8 items-center justify-center gap-1 rounded bg-forest px-3 text-xs font-semibold text-ivory hover:bg-forest-hover"
                    >
                      Convert
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
