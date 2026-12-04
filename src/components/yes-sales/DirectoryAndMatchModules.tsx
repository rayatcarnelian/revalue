"use client";

import React, { useState } from "react";
import { ArrowRight, RefreshCw, ShieldAlert } from "lucide-react";
import { computeDeterministicMatches } from "@/domain/search";
import { formatDate, formatMyr } from "@/domain/format";
import type { ModuleActionRunner } from "./types";

const AI_ROLES = [
  { role: "Buyer Intelligence", mode: "CSV research import + structured brief parsing" },
  { role: "Seller Intelligence", mode: "CSV lead validation + Seller Studio intake" },
  { role: "Asset Specialist", mode: "Structured Asset Passport schema + defect disclosure" },
  { role: "Pricing Analyst", mode: "Illustrative Recovery Calculator & MYR market bands" },
  { role: "Matching Agent", mode: "Transparent deterministic point-scoring rules" },
  { role: "Sales Assistant", mode: "Supervised WhatsApp/email template drafts" },
  { role: "Follow-up Coordinator", mode: "Stage tracker & manual follow-up checklist" },
  { role: "Operations Coordinator", mode: "Responsibility matrix & Malaysia transport bands" },
  { role: "Finance Analyst", mode: "GMV / Fee / Expense / Contribution ledger" },
  { role: "Quality Reviewer", mode: "Mandatory Human Approval Queue + Audit Trail" },
];

/* ========================================================================== */
/* OVERVIEW                                                                    */
/* ========================================================================== */

export function OverviewModule({ snapshot, dark, navigate }: ModuleActionRunner) {
  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  const publishedCount = snapshot.assets.filter((a) => a.listingStatus === "published").length;
  const withheldCount = snapshot.assets.length - publishedCount;
  const pendingApprovals = snapshot.approvals.filter((a) => a.decision === "pending");
  const openHunts = snapshot.inquiries.filter(
    (i) => i.status === "submitted" || i.status === "sourcing-hunt" || i.status === "options-found",
  );

  return (
    <div className="space-y-5">
      <div className={`rounded-lg border p-5 ${cardBg}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#97B39B]">
              Yes Sales Operating System · Demonstration Data
            </p>
            <h1 className={`mt-1 font-display text-2xl font-medium ${textPrimary}`}>
              Commercial Operations &amp; Malaysia Sourcing Overview
            </h1>
            <p className={`mt-1 max-w-2xl text-xs leading-relaxed ${textMuted}`}>
              All counts and figures represent local demonstration records. Use the Sourcing Desk
              to work incoming ReValue buyer quotes and the Approval Queue to publish authorized
              Seller Studio assets.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate("sourcing-desk")}
              className="h-9 rounded bg-forest px-3.5 text-xs font-semibold text-ivory hover:bg-forest-hover"
            >
              Open Sourcing Desk ({openHunts.length})
            </button>
            <button
              type="button"
              onClick={() => navigate("approvals")}
              className={`h-9 rounded border px-3.5 text-xs font-semibold ${subtleBg} ${textPrimary}`}
            >
              Approval Queue ({pendingApprovals.length})
            </button>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
          {[
            { label: "Total Assets (demo)", value: snapshot.assets.length },
            { label: "Published Lots", value: publishedCount },
            { label: "Withheld / Review", value: withheldCount },
            { label: "Tier-2 Refs (MY)", value: snapshot.referenceCatalogCount },
            { label: "Live Inquiries", value: snapshot.inquiries.length },
            { label: "Simulated Deals", value: snapshot.deals.length },
            { label: "Pending Approvals", value: pendingApprovals.length },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-md border px-3 py-2.5 ${subtleBg}`}>
              <dt className={`text-[11px] ${textMuted}`}>{stat.label}</dt>
              <dd className={`mt-1 font-display text-xl font-semibold tabular-nums ${textPrimary}`}>
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={`rounded-lg border p-5 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <h2 className={`text-xs font-semibold uppercase tracking-wider text-[#97B39B]`}>
              Active Buyer Sourcing Tickets ({openHunts.length})
            </h2>
            <button
              type="button"
              onClick={() => navigate("sourcing-desk")}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#97B39B] hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <ul className={`mt-3 divide-y text-xs ${dark ? "divide-white/10" : "divide-line"}`}>
            {snapshot.inquiries.slice(0, 5).map((inq) => (
              <li key={inq.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className={`truncate font-medium ${textPrimary}`}>
                    <span className="font-mono text-[#97B39B]">{inq.id}</span> · {inq.businessName}
                  </p>
                  <p className={`truncate text-[11px] ${textMuted}`}>{inq.message}</p>
                </div>
                <span className={`shrink-0 rounded border px-2 py-0.5 text-[10px] capitalize ${subtleBg} ${textPrimary}`}>
                  {inq.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`rounded-lg border p-5 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Recent Audit Trail ({snapshot.auditEvents.length})
            </h2>
            <button
              type="button"
              onClick={() => navigate("approvals")}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#97B39B] hover:underline"
            >
              Review approvals <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <ul className={`mt-3 divide-y text-xs ${dark ? "divide-white/10" : "divide-line"}`}>
            {snapshot.auditEvents.slice(0, 6).map((ev) => (
              <li key={ev.id} className="py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-[11px] text-[#97B39B]`}>{ev.action}</span>
                  <span className={`text-[10px] ${textMuted}`}>{ev.actor}</span>
                </div>
                <p className={`mt-0.5 text-[11px] ${textMuted}`}>{ev.detail}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* ASSETS (MASTER INVENTORY WITH PRIVATE FIELDS & APPROVAL-GATED PUBLISH)     */
/* ========================================================================== */

export function AssetsModule({
  snapshot,
  actor,
  dark,
  searchQuery,
  busy,
  runAction,
  navigate,
}: ModuleActionRunner) {
  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  const rows = snapshot.assets.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return `${a.id} ${a.title} ${a.area} ${a.listingStatus}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
            Master Asset Inventory ({rows.length})
          </h1>
          <p className={`text-xs ${textMuted}`}>
            Private operational view including seller minimums and withheld records. Publishing
            always routes through the Founder Approval Queue.
          </p>
        </div>
      </div>

      <div className={`overflow-x-auto rounded-lg border ${cardBg}`}>
        <table className="w-full min-w-[740px] text-left text-xs">
          <thead className={`border-b ${dark ? "border-white/10 text-white/55" : "border-line text-muted"}`}>
            <tr>
              <th className="px-4 py-2.5">Asset ID</th>
              <th className="px-4 py-2.5">Equipment</th>
              <th className="px-4 py-2.5">Area</th>
              <th className="px-4 py-2.5 text-right">Asking</th>
              <th className="px-4 py-2.5 text-right">Seller Min (Private)</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
            {rows.map((asset) => (
              <tr key={asset.id}>
                <td className="px-4 py-2.5 font-mono text-[#97B39B]">{asset.id}</td>
                <td className="px-4 py-2.5">
                  <p className={`font-medium ${textPrimary}`}>{asset.title}</p>
                  <p className={`text-[11px] ${textMuted}`}>
                    Qty {asset.quantity} {asset.unitLabel} · {asset.condition}
                  </p>
                </td>
                <td className={`px-4 py-2.5 ${textMuted}`}>{asset.area}</td>
                <td className={`px-4 py-2.5 text-right font-mono tabular-nums ${textPrimary}`}>
                  {formatMyr(asset.askingPriceMyr)}
                </td>
                <td className={`px-4 py-2.5 text-right font-mono tabular-nums ${textMuted}`}>
                  {asset.sellerMinimumMyr ? formatMyr(asset.sellerMinimumMyr) : "—"}
                </td>
                <td className="px-4 py-2.5">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      asset.listingStatus === "published"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-amber-400/15 text-amber-300"
                    }`}
                  >
                    {asset.listingStatus}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  {asset.listingStatus === "published" ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          { action: "request-asset-status", assetId: asset.id, targetStatus: "withdrawn", actor },
                          `Withdrew ${asset.id} from public marketplace.`,
                        )
                      }
                      className={`rounded border px-2 py-1 text-[10px] font-medium ${subtleBg} ${textMuted}`}
                    >
                      Withdraw
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        const ok = await runAction(
                          { action: "request-asset-status", assetId: asset.id, targetStatus: "published", actor },
                          `Queued publishing approval for ${asset.id}.`,
                        );
                        if (ok) navigate("approvals");
                      }}
                      className="rounded bg-forest px-2.5 py-1 text-[10px] font-semibold text-ivory"
                    >
                      Queue publish
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* BUYERS, SELLERS & PARTNERS DIRECTORIES                                     */
/* ========================================================================== */

export function BuyersModule({ snapshot, dark }: ModuleActionRunner) {
  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  return (
    <div className="space-y-6">
      <div>
        <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
          Buyers &amp; Structured Purchasing Requirements
        </h1>
        <p className={`text-xs ${textMuted}`}>
          Fictional demonstration buyers and open purchasing briefs across Malaysia.
        </p>
      </div>

      <div className={`overflow-x-auto rounded-lg border ${cardBg}`}>
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className={`border-b ${dark ? "border-white/10 text-white/55" : "border-line text-muted"}`}>
            <tr>
              <th className="px-4 py-2.5">Req ID</th>
              <th className="px-4 py-2.5">Category</th>
              <th className="px-4 py-2.5">Description</th>
              <th className="px-4 py-2.5">Areas</th>
              <th className="px-4 py-2.5 text-right">Budget Max</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
            {snapshot.requirements.map((req) => (
              <tr key={req.id}>
                <td className="px-4 py-2.5 font-mono text-[#97B39B]">{req.id}</td>
                <td className={`px-4 py-2.5 ${textMuted}`}>{req.category}</td>
                <td className={`px-4 py-2.5 font-medium ${textPrimary}`}>{req.description}</td>
                <td className={`px-4 py-2.5 ${textMuted}`}>{req.preferredAreas.join(", ")}</td>
                <td className={`px-4 py-2.5 text-right font-mono tabular-nums ${textPrimary}`}>
                  {formatMyr(req.budgetMaxMyr)}
                </td>
                <td className={`px-4 py-2.5 capitalize ${textMuted}`}>{req.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SellersModule({ snapshot, dark }: ModuleActionRunner) {
  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  return (
    <div className="space-y-4">
      <div>
        <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
          Sellers &amp; Clearance Opportunities ({snapshot.sellers.length})
        </h1>
        <p className={`text-xs ${textMuted}`}>
          Includes fictional demonstration profiles plus live submissions from the Seller Studio.
        </p>
      </div>
      <div className={`overflow-x-auto rounded-lg border ${cardBg}`}>
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className={`border-b ${dark ? "border-white/10 text-white/55" : "border-line text-muted"}`}>
            <tr>
              <th className="px-4 py-2.5">Seller ID</th>
              <th className="px-4 py-2.5">Business</th>
              <th className="px-4 py-2.5">Area</th>
              <th className="px-4 py-2.5">Route</th>
              <th className="px-4 py-2.5">Ownership Review</th>
              <th className="px-4 py-2.5">Deadline</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
            {snapshot.sellers.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-2.5 font-mono text-[#97B39B]">{s.id}</td>
                <td className="px-4 py-2.5">
                  <p className={`font-medium ${textPrimary}`}>{s.businessName}</p>
                  <p className={`text-[11px] ${textMuted}`}>{s.businessType}</p>
                </td>
                <td className={`px-4 py-2.5 ${textMuted}`}>{s.area}</td>
                <td className={`px-4 py-2.5 ${textMuted}`}>{s.preferredRoute}</td>
                <td className={`px-4 py-2.5 capitalize ${textPrimary}`}>{s.ownershipReview}</td>
                <td className={`px-4 py-2.5 ${textMuted}`}>{formatDate(s.clearanceDeadline)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PartnersModule({ snapshot, dark }: ModuleActionRunner) {
  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  return (
    <div className="space-y-4">
      <div>
        <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
          Malaysia Fulfillment &amp; Dealer Partners ({snapshot.partners.length} Fictional Demos)
        </h1>
        <p className={`text-xs ${textMuted}`}>
          Dealers, lorry providers, inspectors and specialist technicians across Klang Valley,
          Penang, Johor and Sabah/Sarawak. No partner agreement exists yet.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {snapshot.partners.map((p) => (
          <div key={p.id} className={`rounded-lg border p-4 text-xs ${cardBg}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[#97B39B]">{p.id}</span>
              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] uppercase text-amber-300">
                {p.kind}
              </span>
            </div>
            <h2 className={`mt-1.5 font-display text-base font-medium ${textPrimary}`}>{p.name}</h2>
            <p className={`mt-1 ${textMuted}`}>Coverage: {p.coverage.join(" · ")}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {p.capabilities.map((cap) => (
                <span
                  key={cap}
                  className={`rounded border px-2 py-0.5 text-[11px] ${
                    dark ? "border-white/10 bg-[#121514] text-white/80" : "border-line bg-ivory text-ink"
                  }`}
                >
                  {cap}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* DETERMINISTIC MATCHING WORKBENCH                                           */
/* ========================================================================== */

export function MatchingModule({
  snapshot,
  actor,
  dark,
  busy,
  runAction,
  navigate,
}: ModuleActionRunner) {
  const [reqId, setReqId] = useState(snapshot.requirements[0]?.id ?? "");
  const selectedReq =
    snapshot.requirements.find((r) => r.id === reqId) ?? snapshot.requirements[0] ?? null;

  const candidates = selectedReq
    ? computeDeterministicMatches(selectedReq, snapshot.publishedListings)
    : [];

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
            Deterministic Buyer–Asset Matching Engine
          </h1>
          <p className={`text-xs ${textMuted}`}>
            Transparent rule-based point scoring (Category 35 + Keywords 25 + Location 18 + Budget
            12 + Condition 10). Zero hidden AI black box.
          </p>
        </div>

        <select
          aria-label="Select purchasing requirement to match"
          value={selectedReq?.id ?? ""}
          onChange={(e) => setReqId(e.target.value)}
          className={`h-9 max-w-md rounded border px-3 text-xs ${cardBg} ${textPrimary}`}
        >
          {snapshot.requirements.map((r) => (
            <option key={r.id} value={r.id}>
              {r.id} · {r.description.slice(0, 68)}
            </option>
          ))}
        </select>
      </div>

      {selectedReq && (
        <div className={`rounded-lg border p-4 text-xs ${subtleBg}`}>
          <p className={`font-semibold ${textPrimary}`}>
            Requirement {selectedReq.id} ({selectedReq.category}) — Max{" "}
            {formatMyr(selectedReq.budgetMaxMyr)} · Areas: {selectedReq.preferredAreas.join(", ")}
          </p>
          <p className={`mt-1 ${textMuted}`}>{selectedReq.description}</p>
        </div>
      )}

      {candidates.length === 0 ? (
        <div className={`rounded-lg border p-8 text-center text-xs ${cardBg} ${textMuted}`}>
          No published Ready Lots scored ≥ 40 points for this requirement — route to regional
          Malaysia dealers via the Sourcing Desk.
        </div>
      ) : (
        <div className="space-y-3">
          {candidates.map((cand) => (
            <div key={cand.assetId} className={`rounded-lg border p-4 text-xs ${cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono font-semibold text-[#97B39B]">{cand.assetId}</span>
                  <span className={`ml-2 font-display text-base font-medium ${textPrimary}`}>
                    {cand.assetTitle}
                  </span>
                  <span className={`ml-2 ${textMuted}`}>
                    · {cand.area} · {formatMyr(cand.askingPriceMyr)}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded bg-emerald-500/15 px-2.5 py-1 font-mono font-semibold text-emerald-400">
                    Score {cand.score}/100
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      const ok = await runAction(
                        {
                          action: "create-draft",
                          recipientType: "buyer",
                          recipientId: selectedReq?.buyerId ?? "B-401",
                          channel: "whatsapp",
                          subject: `Match Intro: ${cand.assetId} for ${selectedReq?.id}`,
                          body: `Hi, we matched ${cand.assetTitle} (${cand.assetId}) in ${cand.area} asking ${formatMyr(
                            cand.askingPriceMyr,
                          )} to your purchasing brief ${selectedReq?.id} (deterministic score ${
                            cand.score
                          }/100). Subject to inspection and direct terms. Would you like to view?`,
                          generatedBy: "template",
                          actor,
                        },
                        `Created match intro draft for ${cand.assetId} and sent to Approval Queue.`,
                      );
                      if (ok) navigate("approvals");
                    }}
                    className="h-8 rounded bg-forest px-3 font-semibold text-ivory hover:bg-forest-hover"
                  >
                    Draft intro
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {cand.reasons.map((r) => (
                  <span
                    key={r.criterion}
                    className={`rounded border px-2 py-0.5 text-[11px] ${subtleBg} ${textMuted}`}
                  >
                    <strong className={textPrimary}>
                      {r.criterion} +{r.points}:
                    </strong>{" "}
                    {r.detail}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ========================================================================== */
/* SETTINGS & AI ARCHITECTURE GOVERNANCE                                      */
/* ========================================================================== */

export function SettingsModule({
  actor,
  dark,
  busy,
  runAction,
  setActor,
  setDark,
}: ModuleActionRunner & {
  setActor: (a: "Founder A" | "Founder B") => void;
  setDark: (d: boolean) => void;
}) {
  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  return (
    <div className="space-y-5">
      <div>
        <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
          Workspace Settings &amp; AI Provider Governance
        </h1>
        <p className={`text-xs ${textMuted}`}>
          Configure active founder role, workspace theme, and inspect the provider-independent AI
          architecture.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={`space-y-4 rounded-lg border p-5 text-xs ${cardBg}`}>
          <h2 className={`font-display text-base font-medium ${textPrimary}`}>
            Operator Preferences
          </h2>

          <div className="flex items-center justify-between">
            <span className={textMuted}>Active operator (recorded in Audit Trail)</span>
            <div className="flex gap-1.5">
              {(["Founder A", "Founder B"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActor(f)}
                  className={`rounded border px-3 py-1 font-medium ${
                    actor === f ? "border-forest bg-forest text-ivory" : `${subtleBg} ${textPrimary}`
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className={textMuted}>Workspace appearance</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setDark(true)}
                className={`rounded border px-3 py-1 font-medium ${
                  dark ? "border-forest bg-forest text-ivory" : `${subtleBg} ${textPrimary}`
                }`}
              >
                Linear Dark
              </button>
              <button
                type="button"
                onClick={() => setDark(false)}
                className={`rounded border px-3 py-1 font-medium ${
                  !dark ? "border-forest bg-forest text-ivory" : `${subtleBg} ${textPrimary}`
                }`}
              >
                Editorial Light
              </button>
            </div>
          </div>

          <div className={`rounded border border-amber-400/30 bg-amber-400/10 p-3 text-amber-300`}>
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldAlert className="h-4 w-4" /> Security &amp; Production Boundary
            </div>
            <p className="mt-1 leading-relaxed text-[11px] opacity-90">
              Adapter: <code>local-demo</code> (`.local-demo/runtime-store.json`). Do not deploy
              Yes Sales publicly until Supabase Auth, RBAC and PostgreSQL Row Level Security
              (`supabase/schema.sql`) are active.
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => runAction({ action: "reset-demo" }, "Local demonstration store reset.")}
            className={`inline-flex h-9 items-center gap-1.5 rounded border px-3.5 font-semibold ${subtleBg} ${textPrimary}`}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reset local demonstration data
          </button>
        </div>

        <div className={`rounded-lg border p-5 text-xs ${cardBg}`}>
          <h2 className={`font-display text-base font-medium ${textPrimary}`}>
            10 Logical AI Roles (No Paid API Required)
          </h2>
          <p className={`mt-1 text-[11px] ${textMuted}`}>
            Provider adapter: <code>none-deterministic</code>. External LLM providers remain
            unconfigured until founder approval.
          </p>
          <ul className={`mt-3 divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
            {AI_ROLES.map((item) => (
              <li key={item.role} className="flex justify-between gap-2 py-2">
                <span className={`font-medium ${textPrimary}`}>{item.role}</span>
                <span className={`text-right text-[11px] ${textMuted}`}>{item.mode}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
