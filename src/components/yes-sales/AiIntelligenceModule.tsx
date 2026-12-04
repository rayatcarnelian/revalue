"use client";

import React, { useState } from "react";
import { Check, Copy, Cpu, Sparkles, TrendingUp } from "lucide-react";
import type { AiGatewayStatus } from "@/server/ai/provider-gateway";
import { buildYesSalesPlaybook } from "@/domain/ai-engine/sourcing-playbook";
import { formatMyr } from "@/domain/format";
import type { ModuleActionRunner } from "./types";

export function AiIntelligenceModule({
  snapshot,
  actor,
  dark,
  busy,
  runAction,
  navigate,
  gateway,
}: ModuleActionRunner & { gateway: AiGatewayStatus }) {
  const [selectedInqId, setSelectedInqId] = useState(snapshot.inquiries[0]?.id ?? "");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const selected =
    snapshot.inquiries.find((i) => i.id === selectedInqId) ?? snapshot.inquiries[0] ?? null;
  const playbook = selected ? buildYesSalesPlaybook(selected, snapshot.partners) : null;

  const cardBg = dark ? "border-white/10 bg-[#181C1B]" : "border-line bg-surface";
  const subtleBg = dark ? "border-white/10 bg-[#121514]" : "border-line bg-ivory";
  const textPrimary = dark ? "text-white" : "text-ink";
  const textMuted = dark ? "text-white/60" : "text-muted";

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore clipboard failure.
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#97B39B]">
            <Sparkles className="h-3.5 w-3.5" /> ReValue × Yes Sales Deep-Tech Engine
          </p>
          <h1 className={`mt-1 font-display text-xl font-medium ${textPrimary}`}>
            AI Sourcing Playbook, RM/Hour Profit Engine &amp; Provider Gateway
          </h1>
          <p className={`text-xs ${textMuted}`}>
            Select any live buyer inquiry to compute founder-hour economics and generate ready-to-run
            Grok, Mudah.my and Bahasa Malaysia sourcing commands.
          </p>
        </div>

        <select
          aria-label="Select buyer inquiry for sourcing playbook"
          value={selected?.id ?? ""}
          onChange={(e) => setSelectedInqId(e.target.value)}
          className={`h-9 max-w-sm rounded border px-3 text-xs ${cardBg} ${textPrimary}`}
        >
          {snapshot.inquiries.map((i) => (
            <option key={i.id} value={i.id}>
              {i.id} · {i.businessName} ({i.status})
            </option>
          ))}
        </select>
      </div>

      {playbook && selected && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Unit-Economics & Profit/Hour Optimizer */}
          <section className={`space-y-4 rounded-lg border p-5 xl:col-span-5 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#97B39B]`}>
                <TrendingUp className="h-4 w-4" /> Unit-Economics Optimizer ({playbook.inquiryId})
              </h2>
              <span className={`text-[11px] ${textMuted}`}>{playbook.regionLabel.split(" (")[0]}</span>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-xs">
              <div className={`rounded border p-3 ${subtleBg}`}>
                <dt className={textMuted}>Est. Gross Ticket</dt>
                <dd className={`mt-1 font-display text-lg font-semibold tabular-nums ${textPrimary}`}>
                  {formatMyr(playbook.unitEconomics.estimatedGrossMyr)}
                </dd>
              </div>
              <div className={`rounded border p-3 ${subtleBg}`}>
                <dt className={textMuted}>Sourcing Spread (12%)</dt>
                <dd className="mt-1 font-display text-lg font-semibold tabular-nums text-[#97B39B]">
                  {formatMyr(playbook.unitEconomics.sourcingSpreadMyr)}
                </dd>
              </div>
              <div className={`rounded border p-3 ${subtleBg}`}>
                <dt className={textMuted}>Quick Referral (5%)</dt>
                <dd className={`mt-1 font-mono font-semibold ${textPrimary}`}>
                  {formatMyr(playbook.unitEconomics.dealerReferralFeeMyr)}{" "}
                  <span className="text-[10px] text-emerald-400">
                    (~RM {playbook.unitEconomics.rmPerHourQuick}/hr)
                  </span>
                </dd>
              </div>
              <div className={`rounded border p-3 ${subtleBg}`}>
                <dt className={textMuted}>Managed Resale (10%)</dt>
                <dd className={`mt-1 font-mono font-semibold ${textPrimary}`}>
                  {formatMyr(playbook.unitEconomics.managedResaleFeeMyr)}{" "}
                  <span className="text-[10px] text-[#97B39B]">
                    (~RM {playbook.unitEconomics.rmPerHourManaged}/hr)
                  </span>
                </dd>
              </div>
            </dl>

            <div className="rounded border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <p className="font-semibold">Recommended Commercial Path</p>
              <p className="mt-1 leading-relaxed">{playbook.unitEconomics.recommendedStrategy}</p>
            </div>

            <div>
              <p className={`mb-2 text-xs font-semibold ${textPrimary}`}>
                Priority Malaysian Dealers for {playbook.regionLabel.split(" (")[0]}
              </p>
              <ul className="space-y-2 text-xs">
                {playbook.recommendedDealers.map((d) => (
                  <li
                    key={d.id}
                    className={`flex items-center justify-between gap-2 rounded border p-2.5 ${subtleBg}`}
                  >
                    <div>
                      <p className={`font-medium ${textPrimary}`}>{d.name.split(" (")[0]}</p>
                      <p className={`text-[10px] ${textMuted}`}>{d.coverage.join(", ")}</p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        const ok = await runAction(
                          {
                            action: "create-draft",
                            recipientType: "partner",
                            recipientId: d.id,
                            channel: "whatsapp",
                            subject: `Playbook Hunt (${selected.id}) — ${d.name}`,
                            body: `Hi ${d.name}, we have a buyer brief (${selected.id}) in ${playbook.regionLabel} seeking: ${playbook.targetItemSummary} (est. budget ${formatMyr(
                              playbook.unitEconomics.estimatedGrossMyr,
                            )}). Please confirm if you hold matching stock for inspection.`,
                            generatedBy: "simulated-ai",
                            actor,
                          },
                          `Queued dealer hunt draft for ${d.name}.`,
                        );
                        if (ok) navigate("approvals");
                      }}
                      className="rounded bg-forest px-2.5 py-1 text-[10px] font-semibold text-ivory hover:bg-forest-hover"
                    >
                      Queue WA Draft
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Copy-Ready Multi-Channel Malaysia Hunt Playbook */}
          <section className={`space-y-4 rounded-lg border p-5 xl:col-span-7 ${cardBg}`}>
            <h2 className={`text-xs font-semibold uppercase tracking-wider text-[#97B39B]`}>
              Multi-Channel Malaysia Sourcing Commands (Copy-Ready)
            </h2>

            {/* Grok CSV Research Prompt */}
            <div className={`rounded-md border p-3.5 text-xs ${subtleBg}`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`font-semibold ${textPrimary}`}>
                  1. Grok Research Bot Prompt (CSV Output → Paste into Research Imports)
                </span>
                <button
                  type="button"
                  onClick={() => copyText("grok", playbook.grokPrompt)}
                  className="inline-flex items-center gap-1 rounded border border-[#97B39B]/40 px-2 py-0.5 text-[10px] font-semibold text-[#97B39B]"
                >
                  {copiedKey === "grok" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "grok" ? "Copied" : "Copy prompt"}
                </button>
              </div>
              <p className={`mt-2 font-mono text-[11px] leading-relaxed ${textMuted}`}>
                {playbook.grokPrompt}
              </p>
            </div>

            {/* Mudah.my Google X-Ray Query */}
            <div className={`rounded-md border p-3.5 text-xs ${subtleBg}`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`font-semibold ${textPrimary}`}>
                  2. Mudah.my Public Signal X-Ray Query
                </span>
                <button
                  type="button"
                  onClick={() => copyText("mudah", playbook.googleMudahQuery)}
                  className="inline-flex items-center gap-1 rounded border border-[#97B39B]/40 px-2 py-0.5 text-[10px] font-semibold text-[#97B39B]"
                >
                  {copiedKey === "mudah" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "mudah" ? "Copied" : "Copy query"}
                </button>
              </div>
              <p className={`mt-1.5 font-mono text-[11px] ${textMuted}`}>
                {playbook.googleMudahQuery}
              </p>
            </div>

            {/* Bahasa Malaysia Facebook / Local Keywords */}
            <div className={`rounded-md border p-3.5 text-xs ${subtleBg}`}>
              <span className={`font-semibold ${textPrimary}`}>
                3. Bahasa Malaysia / Local Clearance Signal Keywords
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {playbook.bahasaFacebookKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => copyText(kw, kw)}
                    className={`rounded border px-2.5 py-1 font-mono text-[11px] ${cardBg} ${textPrimary}`}
                  >
                    {copiedKey === kw ? "Copied ✓" : kw}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Active 2026-2031 Deep-Tech Stack & Cloud Readiness Matrix */}
      <section className={`rounded-lg border p-5 ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#97B39B]" />
            <h2 className={`font-display text-base font-medium ${textPrimary}`}>
              Active Deep-Tech Architecture &amp; Cloud LLM Upgrade Seams
            </h2>
          </div>
          <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
            Active Mode: {gateway.activeMode} · RM 0 API spend
          </span>
        </div>

        <p className={`mt-1.5 text-xs ${textMuted}`}>{gateway.upgradeNote}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {gateway.localCapabilities.map((cap) => (
            <div key={cap.id} className={`rounded-md border p-3.5 text-xs ${subtleBg}`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`font-semibold ${textPrimary}`}>{cap.name}</span>
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
                  LIVE LOCAL
                </span>
              </div>
              <p className={`mt-1 text-[11px] leading-relaxed ${textMuted}`}>{cap.technique}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
