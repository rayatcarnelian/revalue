"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Cpu, Leaf, ShoppingBag, Sparkles, Trash2, Truck } from "lucide-react";
import type { GeneratedKitPlan, KitLineItem } from "@/domain/ai-engine/space-kit-engine";
import { REGION_LABEL, SECTOR_BY_ID } from "@/domain/vocabulary";
import { formatMyr } from "@/domain/format";
import { useTray } from "@/components/providers/TrayProvider";

const PRESETS = [
  "Opening a 40-seat specialty café in Bangsar with small prep kitchen, budget RM 18,000",
  "40-seat restaurant & central kitchen in Shah Alam, budget RM 14,000",
  "18-person startup office & meeting room in Cyberjaya under RM 11k",
  "Mini-mart retail fit-out in Johor Bahru with gondolas & chillers, budget RM 12,000",
  "Warehouse racking & pallet jacks in Penang under RM 10k",
  "Hair salon & reception studio in Ampang, 6 stations, budget RM 6,500",
];

export function KitBuilderClient({ initialPlan }: { initialPlan: GeneratedKitPlan }) {
  const { addToBasket, setBasketOpen, openInquiry, notify } = useTray();
  const [prompt, setPrompt] = useState(initialPlan.parsed.rawPrompt);
  const [plan, setPlan] = useState<GeneratedKitPlan>(initialPlan);
  const [items, setItems] = useState<KitLineItem[]>(initialPlan.items);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runGenerator(nextPrompt: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: nextPrompt }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; plan?: GeneratedKitPlan };
      if (!res.ok || !data.ok || !data.plan) {
        setError(data.error ?? "Unable to generate kit plan.");
        setLoading(false);
        return;
      }
      setPlan(data.plan);
      setItems(data.plan.items);
    } catch {
      setError("Could not contact the local Space-to-Kit engine.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runGenerator(prompt);
  }

  function removeLine(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  const liveTotal = items.reduce((s, i) => s + i.estimatedLineMyr, 0);
  const liveNewTotal = items.reduce((s, i) => s + i.illustrativeNewRetailMyr, 0);
  const liveSaved = Math.max(0, liveNewTotal - liveTotal);
  const liveSavingsPct = liveNewTotal > 0 ? Math.round((liveSaved / liveNewTotal) * 100) : 0;

  function loadKitIntoBasket() {
    for (const item of items) {
      addToBasket({
        id: item.id,
        tier: item.tier,
        title: item.title,
        quantity: item.recommendedQty,
        unitLabel: item.unitLabel,
        indicativeMyr: Math.round(item.estimatedLineMyr / Math.max(1, item.recommendedQty)),
        sector: item.sector,
      });
    }
    notify(`Loaded ${items.length} Space-to-Kit items into your Quote Basket.`);
    setBasketOpen(true);
  }

  function quoteEntireKitNow() {
    openInquiry({
      kind: "quote-basket",
      defaultRegion: plan.parsed.region,
      subjectTitle: `${plan.parsed.archetypeLabel} Fit-Out Kit (${items.length} items)`,
      askingPriceMyr: liveTotal,
      basketItems: items.map((i) => ({
        id: i.id,
        tier: i.tier,
        title: i.title,
        quantity: i.recommendedQty,
        unitLabel: i.unitLabel,
        indicativeMyr: Math.round(i.estimatedLineMyr / Math.max(1, i.recommendedQty)),
        sector: i.sector,
      })),
      defaultMessage: `Space-to-Kit Brief: "${plan.parsed.rawPrompt}"\nRecommended vehicle: ${plan.lorry.vehicleClass} (${plan.lorry.estimatedVolumeM3} m³).\nItems:\n${items
        .map((i) => `- ${i.id}: ${i.title} (×${i.recommendedQty})`)
        .join("\n")}`,
    });
  }

  return (
    <div className="space-y-8">
      {/* Prompt Bar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-line-strong bg-surface p-5 shadow-[var(--shadow-subtle)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="kit-prompt" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Describe your space, seats, state &amp; budget (EN / BM)
          </label>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-ivory px-2.5 py-0.5 font-mono text-[10px] text-muted">
            <Cpu className="h-3 w-3 text-forest" aria-hidden="true" />
            {plan.engineLabel}
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
          <input
            id="kit-prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Opening a 40-seat specialty café in Bangsar with small prep kitchen, budget RM 18,000…"
            className="h-12 w-full rounded-lg border border-line bg-ivory px-4 text-sm text-ink sm:flex-1"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-12 shrink-0 rounded-lg bg-forest px-6 text-sm font-semibold text-ivory hover:bg-forest-hover disabled:opacity-60"
          >
            {loading ? "Optimizing BOM…" : "Generate B2B Kit →"}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-status-caution-fg">
            {error}
          </p>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-muted">Try a Malaysian scenario:</span>
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPrompt(p);
                runGenerator(p);
              }}
              className="rounded-md border border-line bg-ivory px-2.5 py-1 text-left text-ink transition-colors hover:border-forest"
            >
              {p.slice(0, 52)}…
            </button>
          ))}
        </div>
      </form>

      {/* Parsed Intent & KPI Readout */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="rv-eyebrow">Parsed Space &amp; Region</p>
          <p className="mt-2 font-display text-lg font-medium text-ink">
            {plan.parsed.archetypeLabel}
          </p>
          <p className="mt-1 text-xs text-muted">
            ~{plan.parsed.capacityCount} {plan.parsed.capacityUnit} ·{" "}
            {REGION_LABEL[plan.parsed.region].split(" (")[0]}
          </p>
          <p className="mt-1 text-xs font-medium text-forest tabular-nums">
            Target budget: {formatMyr(plan.parsed.budgetMyr)}
          </p>
        </div>

        <div className="rounded-xl border border-forest/25 bg-forest p-5 text-ivory">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sage">
            Estimated Kit Cost vs. New Retail
          </p>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums">
            {formatMyr(liveTotal)}
          </p>
          <p className="mt-1 text-xs text-ivory/80 tabular-nums">
            Est. new retail ~{formatMyr(liveNewTotal)} ·{" "}
            <strong className="text-sage">Save ~{liveSavingsPct}% ({formatMyr(liveSaved)})</strong>
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <p className="rv-eyebrow">3D Volumetric Lorry Load</p>
            <Truck className="h-4 w-4 text-forest" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-lg font-semibold text-ink">
            {plan.lorry.vehicleClass}
          </p>
          <p className="mt-0.5 text-xs text-muted tabular-nums">
            {plan.lorry.estimatedVolumeM3} m³ / {plan.lorry.cargoCapacityM3} m³ ({plan.lorry.fillPercent}% full) · ~{plan.lorry.estimatedWeightKg} kg
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ivory-deep">
            <div
              className="h-full rounded-full bg-forest transition-all duration-300"
              style={{ width: `${plan.lorry.fillPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-emerald-900/20 bg-status-verified-bg p-5 text-status-verified-fg">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider">Scope-3 Circularity</p>
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums">
            ~{plan.estimatedAvoidedCo2eKg.toLocaleString("en-MY")} kg
          </p>
          <p className="mt-1 text-xs opacity-90">
            Estimated CO₂e avoided vs. manufacturing equivalent commercial equipment new.
          </p>
        </div>
      </div>

      {/* Optimized Bill of Materials Table */}
      <div className="overflow-hidden rounded-xl border border-line-strong bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-ivory px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-medium text-ink">
              Recommended Bill of Materials ({items.length} line items)
            </h2>
            <p className="text-xs text-muted">
              Combines authorized Ready Lots with Malaysia On-Demand References to fit your target
              budget. Remove any line item before quoting.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={items.length === 0}
              onClick={loadKitIntoBasket}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-forest/30 bg-surface px-4 text-xs font-semibold text-forest hover:border-forest disabled:opacity-40"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add all to Quote Basket
            </button>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={quoteEntireKitNow}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-forest px-5 text-xs font-semibold text-ivory hover:bg-forest-hover disabled:opacity-40"
            >
              Send entire kit to Yes Sales →
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-line bg-ivory/60 text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Item &amp; Tier</th>
                <th className="px-5 py-3 font-semibold">Sector</th>
                <th className="px-5 py-3 font-semibold">Why Selected</th>
                <th className="px-5 py-3 text-right font-semibold">Est. ReValue</th>
                <th className="px-5 py-3 text-right font-semibold">Est. New Retail</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-forest">
                        {item.id}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                          item.tier === "ready-lot"
                            ? "bg-status-verified-bg text-status-verified-fg"
                            : "bg-status-pending-bg text-status-pending-fg"
                        }`}
                      >
                        {item.tier === "ready-lot" ? "Ready Lot" : "Sourced on Request"}
                      </span>
                    </div>
                    {item.slug ? (
                      <Link
                        href={`/marketplace/${item.slug}`}
                        className="mt-1 block font-display text-sm font-medium text-ink hover:text-forest hover:underline"
                      >
                        {item.title}
                      </Link>
                    ) : (
                      <p className="mt-1 font-display text-sm font-medium text-ink">{item.title}</p>
                    )}
                    <p className="text-[11px] text-muted">
                      Qty {item.recommendedQty} × {item.unitLabel}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-muted">{SECTOR_BY_ID[item.sector].shortLabel}</td>
                  <td className="px-5 py-3.5 text-ink/85">{item.whyIncluded}</td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold text-ink tabular-nums">
                    {formatMyr(item.estimatedLineMyr)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-muted line-through tabular-nums">
                    {formatMyr(item.illustrativeNewRetailMyr)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeLine(item.id)}
                      aria-label={`Remove ${item.title} from kit`}
                      className="rounded p-1.5 text-muted hover:bg-ivory hover:text-status-caution-fg"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="border-t border-line bg-ivory/60 px-5 py-3 text-[11px] text-muted">
          <strong>Algorithmic disclosure:</strong> Prices, new-retail benchmarks, lorry volume and
          Scope-3 CO₂e savings are indicative algorithmic models based on demonstration data — not
          binding quotations or formal ESG certifications.
        </p>
      </div>
    </div>
  );
}
