"use client";

import { useState } from "react";
import { BarChart3, Check, Copy, DoorOpen, Leaf, Printer, Truck } from "lucide-react";
import type { MalaysiaRegion, PublicListing, ReportedCondition } from "@/domain/types";
import { CONDITIONS, CONDITION_ORDER, MALAYSIA_REGIONS } from "@/domain/vocabulary";
import { formatDimensions, formatMyr } from "@/domain/format";
import { computeAssetIntelligence } from "@/domain/ai-engine/pricing-intelligence";
import {
  computeLorryPacking,
  estimateListingVolumeAndWeight,
  evaluateAccessFit,
} from "@/domain/ai-engine/spatial-logistics";
import { useTray } from "@/components/providers/TrayProvider";

const TRANSPORT_BANDS: Record<MalaysiaRegion, { lorry: string; low: number; high: number; note: string }> = {
  "klang-valley": {
    lorry: "1-tonne / 3-tonne local lorry",
    low: 180,
    high: 420,
    note: "Intra–Klang Valley point-to-point range (ground floor; lift/stairs vary).",
  },
  "penang-northern": {
    lorry: "Interstate consolidated / 3-tonne lorry",
    low: 550,
    high: 1150,
    note: "Klang Valley ↔ Penang / Ipoh interstate haulage estimate.",
  },
  "johor-southern": {
    lorry: "Interstate consolidated / 3-tonne lorry",
    low: 500,
    high: 1050,
    note: "Klang Valley ↔ Johor Bahru / Melaka interstate haulage estimate.",
  },
  "east-coast": {
    lorry: "Interstate 3-tonne lorry",
    low: 550,
    high: 1200,
    note: "Klang Valley ↔ Kuantan / East Coast haulage estimate.",
  },
  "sabah-sarawak": {
    lorry: "Port Klang sea freight + local lorry",
    low: 950,
    high: 2400,
    note: "Illustrative LCL sea freight + port handling; confirm with forwarder.",
  },
};

export function PdpCommercialTools({ listing }: { listing: PublicListing }) {
  const { notify } = useTray();
  const [copied, setCopied] = useState(false);
  const [destRegion, setDestRegion] = useState<MalaysiaRegion>("klang-valley");
  const [rubricCond, setRubricCond] = useState<ReportedCondition>(listing.condition);
  const [doorWidthCm, setDoorWidthCm] = useState<number>(90);
  const [liftWidthCm, setLiftWidthCm] = useState<number>(120);
  const [liftDepthCm, setLiftDepthCm] = useState<number>(200);

  const band = TRANSPORT_BANDS[destRegion];
  const needsSpecialist = listing.fulfilment.dismantlingResponsibility === "qualified-provider";
  const dismantleAllowance = needsSpecialist ? 350 : 0;

  const intel = computeAssetIntelligence(listing);
  const canDismantle = listing.fulfilment.dismantlingResponsibility !== "not-applicable";
  const accessFit = evaluateAccessFit(
    listing.dimensions,
    doorWidthCm,
    liftWidthCm,
    liftDepthCm,
    canDismantle,
  );
  const volWeight = estimateListingVolumeAndWeight(listing);
  const lorryRec = computeLorryPacking([
    { volumeM3Each: volWeight.volumeM3, weightKgEach: volWeight.weightKg, quantity: 1 },
  ]);

  async function copyWhatsAppBrief() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = [
      `*revalue. Asset Passport — ${listing.id}*`,
      `${listing.title} (${listing.quantity} ${listing.unitLabel})`,
      `Asking: ${formatMyr(listing.askingPriceMyr)} (est. ~${intel.estimatedSavingsPct}% below new retail)`,
      `Area: ${listing.area}`,
      `Condition (seller reported): ${CONDITIONS[listing.condition].label}`,
      `Dimensions: ${formatDimensions(listing.dimensions)} · Est. lorry: ${lorryRec.vehicleClass}`,
      `Circularity est.: ~${intel.avoidedCo2eKg} kg CO₂e avoided`,
      listing.knownDefects.length > 0
        ? `Disclosed defects: ${listing.knownDefects.join(" | ")}`
        : "Disclosed defects: None reported (verify on inspection)",
      url ? `Link: ${url}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify("WhatsApp Asset Passport brief copied — ready to paste to your team.");
      setTimeout(() => setCopied(false), 2400);
    } catch {
      notify("Copy not permitted by browser; select text manually.");
    }
  }

  const fitTone =
    accessFit.status === "fits-assembled"
      ? "border-emerald-900/20 bg-status-verified-bg text-status-verified-fg"
      : accessFit.status === "blocked"
        ? "border-red-900/25 bg-status-caution-bg text-status-caution-fg"
        : "border-amber-800/25 bg-status-pending-bg text-status-pending-fg";

  return (
    <div className="space-y-6">
      {/* 1-Click Share & Print Spec Sheet */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-line bg-surface p-4">
        <button
          type="button"
          onClick={copyWhatsAppBrief}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-forest/25 bg-ivory px-3.5 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-ivory"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied WhatsApp brief" : "Copy WhatsApp Asset Brief"}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-forest"
        >
          <Printer className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          Print Asset Passport
        </button>
        <span className="text-[11px] text-muted">
          Forward structured specs, lorry sizing &amp; ESG estimate without screenshots.
        </span>
      </div>

      {/* Algorithmic Valuation, Liquidity & Scope-3 Carbon Intelligence */}
      <section
        aria-labelledby="valuation-intel-heading"
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-forest" aria-hidden="true" />
            <h2 id="valuation-intel-heading" className="font-display text-base font-medium text-ink">
              Pricing intelligence &amp; Scope-3 ESG impact
            </h2>
          </div>
          <span className="rounded border border-line bg-ivory px-2 py-0.5 font-mono text-[10px] text-muted">
            Algorithmic Estimate · Non-Binding
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-ivory p-3.5 text-xs">
            <dt className="text-muted">Est. new MY retail benchmark</dt>
            <dd className="mt-1 font-display text-lg font-semibold text-ink tabular-nums">
              ~{formatMyr(intel.illustrativeNewRetailMyr)}
            </dd>
            <dd className="mt-0.5 font-medium text-forest">
              ~{intel.estimatedSavingsPct}% lower asking price
            </dd>
          </div>

          <div className="rounded-lg border border-line bg-ivory p-3.5 text-xs">
            <dt className="text-muted">Indicative used fair band</dt>
            <dd className="mt-1 font-display text-lg font-semibold text-ink tabular-nums">
              {formatMyr(intel.fairBandMyr[0])} – {formatMyr(intel.fairBandMyr[1])}
            </dd>
            <dd className="mt-0.5 text-muted">
              Position:{" "}
              <strong className="text-ink">
                {intel.pricePosition === "below-typical"
                  ? "Below typical band"
                  : intel.pricePosition === "fair-band"
                    ? "Within fair market band"
                    : "Above typical band"}
              </strong>
            </dd>
          </div>

          <div className="rounded-lg border border-emerald-900/20 bg-status-verified-bg p-3.5 text-xs text-status-verified-fg">
            <dt className="flex items-center gap-1 font-medium">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" /> Embodied carbon avoided
            </dt>
            <dd className="mt-1 font-display text-lg font-semibold tabular-nums">
              ~{intel.avoidedCo2eKg.toLocaleString("en-MY")} kg CO₂e
            </dd>
            <dd className="mt-0.5 text-[11px] opacity-90">
              ~{intel.estimatedMassKg} kg kept out of landfill
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Basis: {intel.materialBasis}. Quick Recovery dealer trade estimate:{" "}
          {formatMyr(intel.quickRecoveryDealerBandMyr[0])} –{" "}
          {formatMyr(intel.quickRecoveryDealerBandMyr[1])} ({intel.estimatedDaysToClear.quickRecovery}).
        </p>
      </section>

      {/* 3D Doorway & Goods Lift Fit Simulator */}
      <section
        aria-labelledby="spatial-fit-heading"
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <DoorOpen className="h-4 w-4 text-forest" aria-hidden="true" />
            <h2 id="spatial-fit-heading" className="font-display text-base font-medium text-ink">
              3D doorway &amp; goods lift clearance check
            </h2>
          </div>
          <div className="flex gap-1.5 text-[10px]">
            <button
              type="button"
              onClick={() => {
                setDoorWidthCm(90);
                setLiftWidthCm(120);
                setLiftDepthCm(200);
              }}
              className="rounded border border-line bg-ivory px-2 py-0.5 text-ink hover:border-forest"
            >
              MY Shophouse (90 cm)
            </button>
            <button
              type="button"
              onClick={() => {
                setDoorWidthCm(150);
                setLiftWidthCm(150);
                setLiftDepthCm(240);
              }}
              className="rounded border border-line bg-ivory px-2 py-0.5 text-ink hover:border-forest"
            >
              Mall Loading (150 cm)
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="fit-door" className="block text-xs font-medium text-ink">
              Doorway width (cm)
            </label>
            <input
              id="fit-door"
              type="number"
              min={40}
              max={400}
              value={doorWidthCm}
              onChange={(e) => setDoorWidthCm(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-lg border border-line bg-ivory px-3 text-xs font-medium text-ink tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="fit-lift-w" className="block text-xs font-medium text-ink">
              Lift width (cm)
            </label>
            <input
              id="fit-lift-w"
              type="number"
              min={60}
              max={400}
              value={liftWidthCm}
              onChange={(e) => setLiftWidthCm(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-lg border border-line bg-ivory px-3 text-xs font-medium text-ink tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="fit-lift-d" className="block text-xs font-medium text-ink">
              Lift depth (cm)
            </label>
            <input
              id="fit-lift-d"
              type="number"
              min={80}
              max={500}
              value={liftDepthCm}
              onChange={(e) => setLiftDepthCm(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-lg border border-line bg-ivory px-3 text-xs font-medium text-ink tabular-nums"
            />
          </div>
        </div>

        <div className={`mt-4 rounded-lg border p-3.5 text-xs ${fitTone}`}>
          <p className="font-semibold">{accessFit.headline}</p>
          <p className="mt-1 leading-relaxed opacity-90">{accessFit.detail}</p>
        </div>
      </section>

      {/* Indicative Landed Cost & Malaysia Lorry Sizing Estimator */}
      <section
        aria-labelledby="landed-cost-heading"
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-forest" aria-hidden="true" />
            <h2 id="landed-cost-heading" className="font-display text-base font-medium text-ink">
              Volumetric lorry sizing &amp; landed cost guide
            </h2>
          </div>
          <span className="rounded border border-line bg-ivory px-2 py-0.5 text-[10px] font-medium text-muted">
            {lorryRec.vehicleClass} · {lorryRec.estimatedVolumeM3} m³ ({lorryRec.fillPercent}% fill)
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <label htmlFor="pdp-dest-region" className="block text-xs font-medium text-ink">
              Destination region in Malaysia
            </label>
            <select
              id="pdp-dest-region"
              value={destRegion}
              onChange={(e) => setDestRegion(e.target.value as MalaysiaRegion)}
              className="mt-1.5 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-xs font-medium text-ink"
            >
              {MALAYSIA_REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-lg border border-line bg-ivory p-3.5 text-xs sm:col-span-7">
            <div>
              <dt className="text-muted">Suggested transport</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {destRegion === "klang-valley" ? lorryRec.vehicleClass : band.lorry}
              </dd>
              <dd className="mt-0.5 text-[11px] text-muted tabular-nums">
                Est. {formatMyr(band.low)} – {formatMyr(band.high)}
              </dd>
            </div>
            <div className="border-l border-line pl-3">
              <dt className="text-muted">Illustrative landed total</dt>
              <dd className="mt-0.5 font-display text-base font-semibold text-forest tabular-nums">
                {formatMyr(listing.askingPriceMyr + band.low + dismantleAllowance)} –{" "}
                {formatMyr(listing.askingPriceMyr + band.high + dismantleAllowance)}
              </dd>
              {needsSpecialist && (
                <dd className="mt-0.5 text-[10px] text-status-pending-fg">
                  Includes ~RM 350 specialist dismantling allowance
                </dd>
              )}
            </div>
          </dl>
        </div>
        <p className="mt-3 text-[11px] text-muted">
          {band.note} Buyers appoint and pay independent transport providers under agreed terms.
        </p>
      </section>

      {/* Interactive Condition Grading Rubric */}
      <section
        aria-labelledby="rubric-heading"
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="rubric-heading" className="font-display text-base font-medium text-ink">
            ReValue condition grading rubric
          </h2>
          <span className="text-xs text-muted">
            This lot is reported as:{" "}
            <strong className="text-ink">{CONDITIONS[listing.condition].label}</strong>
          </span>
        </div>

        <div role="tablist" aria-label="Condition grades" className="mt-3 flex flex-wrap gap-1.5">
          {CONDITION_ORDER.map((c) => {
            const active = c === rubricCond;
            const isCurrentLot = c === listing.condition;
            return (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRubricCond(c)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-forest bg-forest text-ivory"
                    : "border-line bg-ivory text-ink hover:border-forest"
                }`}
              >
                {CONDITIONS[c].label}
                {isCurrentLot ? " (this lot)" : ""}
              </button>
            );
          })}
        </div>

        <div className="mt-3 rounded-lg border border-line bg-ivory p-3.5 text-xs leading-relaxed text-ink">
          <p className="font-semibold">{CONDITIONS[rubricCond].label}</p>
          <p className="mt-1 text-muted">{CONDITIONS[rubricCond].description}</p>
        </div>
      </section>
    </div>
  );
}
