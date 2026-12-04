"use client";

import { useState } from "react";
import { formatMyr } from "@/domain/format";

/**
 * Section 09.B — Illustrative Seller Recovery Calculator.
 * Explicitly labelled as an illustrative arithmetic tool, never a valuation or guarantee.
 */
export function RecoveryCalculator() {
  const [salePrice, setSalePrice] = useState<number>(8500);
  const [commissionPct, setCommissionPct] = useState<number>(10);
  const [otherCosts, setOtherCosts] = useState<number>(250);

  const safeSale = Number.isFinite(salePrice) && salePrice >= 0 ? salePrice : 0;
  const safePct =
    Number.isFinite(commissionPct) && commissionPct >= 0 && commissionPct <= 50
      ? commissionPct
      : 0;
  const safeCosts = Number.isFinite(otherCosts) && otherCosts >= 0 ? otherCosts : 0;

  const commissionMyr = Math.round((safeSale * safePct) / 100);
  const netProceeds = Math.max(0, safeSale - commissionMyr - safeCosts);

  return (
    <div className="rounded-xl border border-ivory/15 bg-ivory text-ink p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
        <div>
          <p className="rv-eyebrow">Illustrative recovery calculator</p>
          <h3 className="mt-1 font-display text-lg font-medium text-ink">
            Estimate indicative net seller proceeds
          </h3>
        </div>
        <span className="rounded-md border border-line bg-ivory-deep px-2 py-0.5 text-[11px] font-medium text-muted">
          Illustrative · Non-binding
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="calc-sale-price" className="block text-xs font-medium text-ink">
            Estimated sale price (MYR)
          </label>
          <input
            id="calc-sale-price"
            type="number"
            min={0}
            step={100}
            value={salePrice}
            onChange={(e) => setSalePrice(Number(e.target.value))}
            className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="calc-commission" className="block text-xs font-medium text-ink">
            Proposed commission (%)
          </label>
          <input
            id="calc-commission"
            type="number"
            min={0}
            max={40}
            step={0.5}
            value={commissionPct}
            onChange={(e) => setCommissionPct(Number(e.target.value))}
            className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink tabular-nums"
          />
          <div className="mt-1.5 flex gap-1.5">
            {[
              { label: "5% referral", pct: 5 },
              { label: "10% managed", pct: 10 },
              { label: "15% complex", pct: 15 },
            ].map((preset) => (
              <button
                key={preset.pct}
                type="button"
                onClick={() => setCommissionPct(preset.pct)}
                className="rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-medium text-muted hover:border-forest hover:text-ink"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="calc-costs" className="block text-xs font-medium text-ink">
            Seller-borne dismantling / transport (MYR)
          </label>
          <input
            id="calc-costs"
            type="number"
            min={0}
            step={50}
            value={otherCosts}
            onChange={(e) => setOtherCosts(Number(e.target.value))}
            className="mt-1.5 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink tabular-nums"
          />
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted">Hypothetical gross sale</dt>
          <dd className="mt-0.5 font-display text-lg font-medium text-ink tabular-nums">
            {formatMyr(safeSale)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Proposed fee + direct costs</dt>
          <dd className="mt-0.5 font-display text-lg font-medium text-muted tabular-nums">
            − {formatMyr(commissionMyr + safeCosts)}
          </dd>
        </div>
        <div className="sm:border-l sm:border-line sm:pl-4">
          <dt className="text-xs font-medium text-forest">Indicative net seller proceeds</dt>
          <dd className="mt-0.5 font-display text-2xl font-semibold text-forest tabular-nums">
            {formatMyr(netProceeds)}
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Illustrative arithmetic only. This is not an equipment valuation, price commitment or
        guarantee of buyer demand. Actual fees, taxes and responsibilities are negotiated in writing.
      </p>
    </div>
  );
}
