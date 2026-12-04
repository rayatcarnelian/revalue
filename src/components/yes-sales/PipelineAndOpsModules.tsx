"use client";

import React, { useState } from "react";
import { Check, Copy, FileText, Kanban, Printer, Table2, Upload, X } from "lucide-react";
import type { Deal, DealStage } from "@/domain/types";
import { formatDate, formatMyr } from "@/domain/format";
import { generateDealDocumentPack } from "@/domain/ai-engine/deal-automation";
import type { ModuleActionRunner } from "./types";

const KANBAN_STAGES: { id: DealStage; label: string }[] = [
  { id: "lead", label: "Lead" },
  { id: "qualified", label: "Qualified" },
  { id: "inspection", label: "Inspection" },
  { id: "offer", label: "Offer" },
  { id: "agreed", label: "Agreed" },
  { id: "collection", label: "Collection" },
  { id: "completed", label: "Completed" },
];

/* ========================================================================== */
/* DEALS (KANBAN + TABLE WITH PERSISTENT STAGE CHANGES)                       */
/* ========================================================================== */

export function DealsModule({ snapshot, actor, dark, busy, runAction }: ModuleActionRunner) {
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [docDeal, setDocDeal] = useState<Deal | null>(null);
  const [activeDocIdx, setActiveDocIdx] = useState(0);
  const [copiedDoc, setCopiedDoc] = useState(false);

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  const docPack = docDeal
    ? generateDealDocumentPack(
        docDeal,
        snapshot.assets.filter((a) => docDeal.assetIds.includes(a.id)),
      )
    : [];
  const activeDoc = docPack[activeDocIdx] ?? docPack[0] ?? null;

  async function copyCurrentDoc() {
    if (!activeDoc) return;
    try {
      await navigator.clipboard.writeText(activeDoc.body);
      setCopiedDoc(true);
      setTimeout(() => setCopiedDoc(false), 2000);
    } catch {
      // Ignore clipboard failure.
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
            Deals Pipeline (Simulated Demonstration Data)
          </h1>
          <p className={`text-xs ${textMuted}`}>
            Stage updates persist locally and log to the audit trail. Gross merchandise value is
            kept separate from proposed fee revenue.
          </p>
        </div>

        <div className={`inline-flex rounded-lg border p-1 text-xs ${cardBg}`}>
          <button
            type="button"
            onClick={() => setView("kanban")}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-medium ${
              view === "kanban" ? "bg-forest text-ivory" : textMuted
            }`}
          >
            <Kanban className="h-3.5 w-3.5" /> Kanban
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-medium ${
              view === "table" ? "bg-forest text-ivory" : textMuted
            }`}
          >
            <Table2 className="h-3.5 w-3.5" /> Table
          </button>
        </div>
      </div>

      {view === "kanban" ? (
        <div className="grid grid-cols-1 gap-3 overflow-x-auto md:grid-cols-3 xl:grid-cols-7">
          {KANBAN_STAGES.map((col) => {
            const colDeals = snapshot.deals.filter((d) => d.stage === col.id);
            return (
              <div key={col.id} className={`flex flex-col rounded-lg border p-3 ${subtleBg}`}>
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className={`font-semibold ${textPrimary}`}>{col.label}</span>
                  <span className={`font-mono ${textMuted}`}>{colDeals.length}</span>
                </div>
                <div className="space-y-2.5">
                  {colDeals.length === 0 ? (
                    <p className={`py-4 text-center text-[11px] ${textMuted}`}>Empty stage</p>
                  ) : (
                    colDeals.map((deal) => (
                      <div key={deal.id} className={`rounded-md border p-3 text-xs ${cardBg}`}>
                        <span className="font-mono text-[10px] text-[#97B39B]">{deal.id}</span>
                        <p className={`mt-1 font-medium leading-snug ${textPrimary}`}>
                          {deal.title}
                        </p>
                        <div className={`mt-2 flex items-center justify-between text-[11px] ${textMuted}`}>
                          <span>{deal.route}</span>
                          <span className="font-mono tabular-nums">
                            {formatMyr(deal.grossValueMyr)}
                          </span>
                        </div>
                        <select
                          aria-label={`Change stage for ${deal.id}`}
                          disabled={busy}
                          value={deal.stage}
                          onChange={(e) =>
                            runAction(
                              {
                                action: "update-deal-stage",
                                dealId: deal.id,
                                stage: e.target.value,
                                actor,
                              },
                              `Moved ${deal.id} to ${e.target.value}.`,
                            )
                          }
                          className={`mt-2.5 h-7 w-full rounded border px-1.5 text-[11px] ${subtleBg} ${textPrimary}`}
                        >
                          {KANBAN_STAGES.map((s) => (
                            <option key={s.id} value={s.id}>
                              Stage: {s.label}
                            </option>
                          ))}
                          <option value="lost">Stage: Lost</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            setDocDeal(deal);
                            setActiveDocIdx(0);
                          }}
                          className="mt-2 inline-flex h-7 w-full items-center justify-center gap-1 rounded border border-[#97B39B]/35 text-[10px] font-semibold text-[#97B39B] hover:bg-white/10"
                        >
                          <FileText className="h-3 w-3" /> Deal Pack (4 Docs)
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={`overflow-x-auto rounded-lg border ${cardBg}`}>
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className={`border-b ${dark ? "border-white/10 text-white/55" : "border-line text-muted"}`}>
              <tr>
                <th className="px-4 py-2.5">Deal ID</th>
                <th className="px-4 py-2.5">Scenario</th>
                <th className="px-4 py-2.5">Route</th>
                <th className="px-4 py-2.5">Stage</th>
                <th className="px-4 py-2.5 text-right">Illustrative GMV</th>
                <th className="px-4 py-2.5 text-right">Proposed Fee</th>
                <th className="px-4 py-2.5 text-right">Deal Pack</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
              {snapshot.deals.map((deal) => (
                <tr key={deal.id}>
                  <td className="px-4 py-3 font-mono text-[#97B39B]">{deal.id}</td>
                  <td className={`px-4 py-3 font-medium ${textPrimary}`}>{deal.title}</td>
                  <td className={`px-4 py-3 ${textMuted}`}>{deal.route}</td>
                  <td className="px-4 py-3">
                    <select
                      disabled={busy}
                      value={deal.stage}
                      onChange={(e) =>
                        runAction(
                          { action: "update-deal-stage", dealId: deal.id, stage: e.target.value, actor },
                          `Updated ${deal.id} stage.`,
                        )
                      }
                      className={`h-7 rounded border px-2 text-xs ${subtleBg} ${textPrimary}`}
                    >
                      {KANBAN_STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                      <option value="lost">Lost</option>
                    </select>
                  </td>
                  <td className={`px-4 py-3 text-right font-mono tabular-nums ${textPrimary}`}>
                    {formatMyr(deal.grossValueMyr)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#97B39B]">
                    {deal.grossValueMyr && deal.feeRate
                      ? formatMyr(Math.round(deal.grossValueMyr * deal.feeRate))
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setDocDeal(deal);
                        setActiveDocIdx(0);
                      }}
                      className="inline-flex h-7 items-center gap-1 rounded border border-[#97B39B]/35 px-2.5 text-[11px] font-semibold text-[#97B39B] hover:bg-white/10"
                    >
                      <FileText className="h-3 w-3" /> 4 Docs
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 1-Click Automated 4-Document Commercial Deal Pack Drawer */}
      {docDeal && activeDoc && (
        <section className={`rounded-lg border p-5 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/10 pb-3">
            <div>
              <span className="font-mono text-xs font-semibold text-[#97B39B]">
                AUTOMATED DEAL PACK · {docDeal.id}
              </span>
              <h2 className={`font-display text-base font-medium ${textPrimary}`}>
                {docDeal.title}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyCurrentDoc}
                className={`inline-flex h-8 items-center gap-1 rounded border px-3 text-xs font-medium ${subtleBg} ${textPrimary}`}
              >
                {copiedDoc ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedDoc ? "Copied" : "Copy text"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-8 items-center gap-1 rounded bg-forest px-3 text-xs font-semibold text-ivory"
              >
                <Printer className="h-3.5 w-3.5" /> Print / PDF
              </button>
              <button
                type="button"
                onClick={() => setDocDeal(null)}
                aria-label="Close Deal Pack viewer"
                className={`rounded p-1 ${textMuted}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {docPack.map((d, idx) => (
              <button
                key={d.kind}
                type="button"
                onClick={() => setActiveDocIdx(idx)}
                className={`rounded border px-3 py-1.5 text-xs font-medium ${
                  idx === activeDocIdx
                    ? "border-forest bg-forest text-ivory"
                    : `${subtleBg} ${textMuted}`
                }`}
              >
                {idx + 1}. {d.title}
              </button>
            ))}
          </div>

          <pre
            className={`mt-3 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-md border p-4 font-mono text-xs leading-relaxed ${subtleBg} ${textPrimary}`}
          >
            {activeDoc.body}
          </pre>
        </section>
      )}
    </div>
  );
}

/* ========================================================================== */
/* APPROVAL QUEUE (MANDATORY HUMAN GATE)                                      */
/* ========================================================================== */

export function ApprovalsModule({ snapshot, actor, dark, busy, runAction }: ModuleActionRunner) {
  const [rationaleMap, setRationaleMap] = useState<Record<string, string>>({});
  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  const pending = snapshot.approvals.filter((a) => a.decision === "pending");
  const resolved = snapshot.approvals.filter((a) => a.decision !== "pending");

  return (
    <div className="space-y-6">
      <div>
        <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
          Human Approval Queue ({pending.length} pending)
        </h1>
        <p className={`text-xs ${textMuted}`}>
          Mandatory governance gate: public publishing, external messages, quotations and
          commitments require explicit founder sign-off. Approving a <code>publishing</code> ticket
          immediately promotes the asset onto the public ReValue marketplace.
        </p>
      </div>

      {pending.length === 0 ? (
        <div className={`rounded-lg border p-8 text-center ${cardBg}`}>
          <p className={`font-display text-base font-medium ${textPrimary}`}>
            All consequential actions have been reviewed
          </p>
          <p className={`mt-1 text-xs ${textMuted}`}>
            New Seller Studio submissions, quotations or communication drafts will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((ap) => (
            <div key={ap.id} className={`rounded-lg border p-4 ${cardBg}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-amber-300">{ap.id}</span>
                    <span className="rounded border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] uppercase text-amber-300">
                      {ap.subjectType}
                    </span>
                    <span className={`font-mono ${textPrimary}`}>{ap.subjectId}</span>
                  </div>
                  <p className={`mt-1.5 text-xs leading-relaxed ${textMuted}`}>{ap.rationale}</p>
                </div>
                <span className={`text-[11px] ${textMuted}`}>{formatDate(ap.requestedAt)}</span>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={rationaleMap[ap.id] ?? ""}
                  onChange={(e) =>
                    setRationaleMap((prev) => ({ ...prev, [ap.id]: e.target.value }))
                  }
                  placeholder="Optional founder decision note recorded in Audit Trail…"
                  className={`h-9 flex-1 rounded border px-3 text-xs ${subtleBg} ${textPrimary}`}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        {
                          action: "decide-approval",
                          approvalId: ap.id,
                          decision: "approved",
                          rationale: rationaleMap[ap.id] || `Approved by ${actor}.`,
                          actor,
                        },
                        `Approved ${ap.id} (${ap.subjectType} ${ap.subjectId}).`,
                      )
                    }
                    className="inline-flex h-9 items-center gap-1 rounded bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-600"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        {
                          action: "decide-approval",
                          approvalId: ap.id,
                          decision: "rejected",
                          rationale: rationaleMap[ap.id] || `Rejected by ${actor}.`,
                          actor,
                        },
                        `Rejected ${ap.id}.`,
                      )
                    }
                    className="inline-flex h-9 items-center gap-1 rounded border border-red-400/40 px-3 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {resolved.length > 0 && (
        <div className={`rounded-lg border p-4 ${cardBg}`}>
          <h2 className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>
            Recent founder decisions ({resolved.length})
          </h2>
          <ul className={`mt-2 divide-y text-xs ${dark ? "divide-white/10" : "divide-line"}`}>
            {resolved.slice(0, 8).map((ap) => (
              <li key={ap.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className={textPrimary}>
                  <span className="font-mono text-[#97B39B]">{ap.id}</span> · {ap.subjectType}{" "}
                  <strong>{ap.subjectId}</strong> — {ap.decidedBy}
                </span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    ap.decision === "approved"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-red-500/15 text-red-400"
                  }`}
                >
                  {ap.decision}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ========================================================================== */
/* COMMUNICATIONS (TEMPLATES + HUMAN-APPROVED MANUAL DISPATCH)                */
/* ========================================================================== */

export function CommunicationsModule({ snapshot, actor, dark, busy, runAction }: ModuleActionRunner) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [channel, setChannel] = useState<"whatsapp" | "email" | "phone-script">("whatsapp");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  async function handleCreateDraft(e: React.FormEvent) {
    e.preventDefault();
    if (subject.trim().length < 3 || body.trim().length < 10) return;
    const ok = await runAction(
      {
        action: "create-draft",
        recipientType: "buyer",
        recipientId: "B-401",
        channel,
        subject,
        body,
        generatedBy: "human",
        actor,
      },
      "Draft created and queued for mandatory founder approval.",
    );
    if (ok) {
      setSubject("");
      setBody("");
    }
  }

  async function copyDraft(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failure.
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
          Communications &amp; Supervised Message Drafts
        </h1>
        <p className={`text-xs ${textMuted}`}>
          No automated or bulk messaging is sent. Every draft requires founder approval before a
          human copies and sends it via WhatsApp Business or email.
        </p>
      </div>

      <form onSubmit={handleCreateDraft} className={`space-y-3 rounded-lg border p-4 ${cardBg}`}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Message subject / reference…"
            className={`h-9 rounded border px-3 text-xs sm:col-span-2 ${subtleBg} ${textPrimary}`}
          />
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as "whatsapp" | "email" | "phone-script")}
            className={`h-9 rounded border px-2.5 text-xs ${subtleBg} ${textPrimary}`}
          >
            <option value="whatsapp">WhatsApp manual message</option>
            <option value="email">Email draft</option>
            <option value="phone-script">Phone script</option>
          </select>
        </div>
        <textarea
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Compose message draft (queued into Approval Queue before manual dispatch)…"
          className={`w-full rounded border p-2.5 text-xs ${subtleBg} ${textPrimary}`}
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="h-8 rounded bg-forest px-4 text-xs font-semibold text-ivory hover:bg-forest-hover"
          >
            Save draft &amp; request approval
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {snapshot.communicationDrafts.map((draft) => (
          <div key={draft.id} className={`rounded-lg border p-4 text-xs ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[#97B39B]">{draft.id}</span>
                <span className={`font-semibold ${textPrimary}`}>{draft.subject}</span>
                <span className={`rounded border px-1.5 py-0.5 text-[10px] uppercase ${subtleBg} ${textMuted}`}>
                  {draft.channel} · {draft.generatedBy}
                </span>
              </div>
              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                {draft.status}
              </span>
            </div>
            <p className={`mt-2 leading-relaxed ${textMuted}`}>{draft.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyDraft(draft.id, draft.body)}
                className={`inline-flex h-8 items-center gap-1.5 rounded border px-3 text-[11px] font-medium ${subtleBg} ${textPrimary}`}
              >
                <Copy className="h-3 w-3" />
                {copiedId === draft.id ? "Copied" : "Copy text"}
              </button>
              <button
                type="button"
                disabled={busy || draft.status !== "approved"}
                title={
                  draft.status !== "approved"
                    ? "Approve this draft in Approval Queue before marking sent"
                    : "Record manual send"
                }
                onClick={() =>
                  runAction(
                    { action: "mark-draft-sent", draftId: draft.id, actor },
                    `Recorded ${draft.id} as sent manually.`,
                  )
                }
                className="h-8 rounded bg-forest px-3 text-[11px] font-semibold text-ivory disabled:opacity-40"
              >
                Mark sent manually
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* FINANCE (ILLUSTRATIVE GMV vs FEE REVENUE vs CONTRIBUTION)                  */
/* ========================================================================== */

export function FinanceModule({ snapshot, actor, dark, busy, runAction }: ModuleActionRunner) {
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [dealId, setDealId] = useState<string>("");

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  const totalGmv = snapshot.deals.reduce((s, d) => s + (d.grossValueMyr ?? 0), 0);
  const totalFee = snapshot.commissions.reduce((s, c) => s + c.amountMyr, 0);
  const totalExp = snapshot.expenses.reduce((s, e) => s + e.amountMyr, 0);
  const contribution = totalFee - totalExp;

  async function handleLogExpense(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(amount);
    if (desc.trim().length < 3 || !Number.isFinite(num) || num <= 0) return;
    const ok = await runAction(
      {
        action: "add-expense",
        dealId: dealId || null,
        description: desc,
        amountMyr: num,
        actor,
      },
      `Logged illustrative expense RM ${num}.`,
    );
    if (ok) {
      setDesc("");
      setAmount("");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
          Finance &amp; Contribution Ledger (Illustrative Demo Data Only)
        </h1>
        <p className={`text-xs ${textMuted}`}>
          Strictly separates simulated Gross Merchandise Value (never ReValue revenue) from
          proposed service fees, direct costs and net contribution. Zero actual revenue claimed.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Simulated Pipeline GMV (not revenue)", value: formatMyr(totalGmv) },
          { label: "Illustrative Service Fees", value: formatMyr(totalFee) },
          { label: "Direct Deal Expenses", value: formatMyr(totalExp) },
          { label: "Illustrative Net Contribution", value: formatMyr(contribution) },
        ].map((kpi) => (
          <div key={kpi.label} className={`rounded-lg border p-4 ${cardBg}`}>
            <dt className={`text-[11px] ${textMuted}`}>{kpi.label}</dt>
            <dd className={`mt-1 font-display text-2xl font-semibold tabular-nums ${textPrimary}`}>
              {kpi.value}
            </dd>
          </div>
        ))}
      </dl>

      <form onSubmit={handleLogExpense} className={`grid grid-cols-1 gap-2.5 rounded-lg border p-4 sm:grid-cols-4 ${cardBg}`}>
        <input
          type="text"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Direct expense (e.g. Shah Alam inspection toll/fuel)…"
          className={`h-9 rounded border px-3 text-xs sm:col-span-2 ${subtleBg} ${textPrimary}`}
        />
        <input
          type="number"
          min={1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="MYR"
          className={`h-9 rounded border px-3 text-xs tabular-nums ${subtleBg} ${textPrimary}`}
        />
        <div className="flex gap-2">
          <select
            aria-label="Link expense to deal"
            value={dealId}
            onChange={(e) => setDealId(e.target.value)}
            className={`h-9 flex-1 rounded border px-2 text-xs ${subtleBg} ${textPrimary}`}
          >
            <option value="">General</option>
            {snapshot.deals.map((d) => (
              <option key={d.id} value={d.id}>
                {d.id}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy}
            className="h-9 rounded bg-forest px-3 text-xs font-semibold text-ivory"
          >
            Log
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={`rounded-lg border p-4 text-xs ${cardBg}`}>
          <h2 className={`font-semibold ${textPrimary}`}>Illustrative Commissions</h2>
          <ul className={`mt-2 divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
            {snapshot.commissions.map((c) => (
              <li key={c.id} className="flex justify-between py-2">
                <span className={textMuted}>
                  <span className="font-mono text-[#97B39B]">{c.id}</span> · Deal {c.dealId} (
                  {Math.round(c.rate * 100)}%)
                </span>
                <span className={`font-mono font-semibold ${textPrimary}`}>
                  {formatMyr(c.amountMyr)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className={`rounded-lg border p-4 text-xs ${cardBg}`}>
          <h2 className={`font-semibold ${textPrimary}`}>Logged Direct Expenses</h2>
          <ul className={`mt-2 divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
            {snapshot.expenses.map((ex) => (
              <li key={ex.id} className="flex justify-between gap-2 py-2">
                <span className={textMuted}>
                  <span className="font-mono">{ex.id}</span> · {ex.description}
                </span>
                <span className={`shrink-0 font-mono font-semibold ${textPrimary}`}>
                  − {formatMyr(ex.amountMyr)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* RESEARCH IMPORTS (CHATGPT / GEMINI / GROK CSV VALIDATOR)                   */
/* ========================================================================== */

const SAMPLE_CSV = `company,record_type,area,category,source_url,verification_date
Klang Valley Stainless Buyback Demo 1,dealer,Shah Alam,stainless-steel,https://example.invalid/dealer-1,2026-12-03
Penang Cafe Closure Lead Demo 2,opportunity,George Town,fb-cafe,https://example.invalid/closure-2,2026-12-03
JB Mini-Mart Gondola Buyer Demo 3,buyer,Johor Bahru,retail-minimart,,2026-12-03`;

export function ResearchImportsModule({ snapshot, actor, dark, busy, runAction }: ModuleActionRunner) {
  const [csvText, setCsvText] = useState("");
  const [source, setSource] = useState<"grok" | "gemini" | "chatgpt" | "manual">("grok");

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!csvText.trim()) return;
    const ok = await runAction(
      { action: "import-csv", csvText, source, actor },
      `Validated & imported ${source.toUpperCase()} CSV records.`,
    );
    if (ok) setCsvText("");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className={`font-display text-xl font-medium ${textPrimary}`}>
            AI Research CSV Importer (ChatGPT · Gemini · Grok)
          </h1>
          <p className={`text-xs ${textMuted}`}>
            Zero paid LLM API dependency: paste or upload structured CSV outputs from Grok, Gemini
            or ChatGPT, sanitize every row and verify manually before acting.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCsvText(SAMPLE_CSV)}
          className={`h-8 rounded border px-3 text-xs font-medium ${subtleBg} ${textPrimary}`}
        >
          Load sample Grok CSV
        </button>
      </div>

      <form onSubmit={handleImport} className={`space-y-3 rounded-lg border p-4 ${cardBg}`}>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label htmlFor="csv-src" className={textMuted}>
            Research source:
          </label>
          <select
            id="csv-src"
            value={source}
            onChange={(e) => setSource(e.target.value as "grok" | "gemini" | "chatgpt" | "manual")}
            className={`h-8 rounded border px-2.5 ${subtleBg} ${textPrimary}`}
          >
            <option value="grok">Grok public research</option>
            <option value="gemini">Gemini competitor / doc analysis</option>
            <option value="chatgpt">ChatGPT strategy / lead sheet</option>
            <option value="manual">Manual founder research</option>
          </select>
        </div>

        <textarea
          rows={5}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="Paste CSV with header row: company,record_type,area,category,source_url,verification_date"
          className={`w-full rounded border p-3 font-mono text-xs ${subtleBg} ${textPrimary}`}
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy || !csvText.trim()}
            className="inline-flex h-9 items-center gap-1.5 rounded bg-forest px-4 text-xs font-semibold text-ivory disabled:opacity-40"
          >
            <Upload className="h-3.5 w-3.5" /> Validate &amp; import CSV
          </button>
        </div>
      </form>

      <div className={`overflow-x-auto rounded-lg border ${cardBg}`}>
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className={`border-b ${dark ? "border-white/10 text-white/55" : "border-line text-muted"}`}>
            <tr>
              <th className="px-4 py-2.5">ID</th>
              <th className="px-4 py-2.5">Source</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Lead / Entity</th>
              <th className="px-4 py-2.5">Verification</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${dark ? "divide-white/10" : "divide-line"}`}>
            {snapshot.researchRecords.map((rec) => (
              <tr key={rec.id}>
                <td className="px-4 py-2.5 font-mono text-[#97B39B]">{rec.id}</td>
                <td className={`px-4 py-2.5 uppercase ${textMuted}`}>{rec.source}</td>
                <td className={`px-4 py-2.5 capitalize ${textMuted}`}>{rec.recordType}</td>
                <td className={`px-4 py-2.5 font-medium ${textPrimary}`}>{rec.name}</td>
                <td className="px-4 py-2.5">
                  <span className={`rounded border px-2 py-0.5 text-[10px] capitalize ${subtleBg} ${textPrimary}`}>
                    {rec.verification}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          { action: "update-research", recordId: rec.id, verification: "verified", actor },
                          `Verified ${rec.id}.`,
                        )
                      }
                      className="rounded border border-emerald-500/40 px-2 py-0.5 text-[10px] font-medium text-emerald-400"
                    >
                      Verify
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          { action: "update-research", recordId: rec.id, verification: "rejected", actor },
                          `Rejected ${rec.id}.`,
                        )
                      }
                      className="rounded border border-red-400/40 px-2 py-0.5 text-[10px] font-medium text-red-400"
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
