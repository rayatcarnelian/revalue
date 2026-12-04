"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, TrendingUp, Truck } from "lucide-react";
import { MALAYSIA_ASSET_INDEX, type SectorIndexSeries } from "@/domain/ai-engine/market-index";
import { formatMyr } from "@/domain/format";

export function MarketIndexClient() {
  const [selectedSector, setSelectedSector] = useState<string>(MALAYSIA_ASSET_INDEX[0]!.sector);
  const active: SectorIndexSeries =
    MALAYSIA_ASSET_INDEX.find((s) => s.sector === selectedSector) ?? MALAYSIA_ASSET_INDEX[0]!;

  // SVG coordinates for 5-year residual curve (Year 0 to Year 5)
  const chartW = 540;
  const chartH = 210;
  const padL = 42;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const points = active.residualCurvePct.map((pct, year) => {
    const x = padL + (year / 5) * innerW;
    const y = padT + ((100 - pct) / 100) * innerH;
    return { x, y, pct, year };
  });

  const linePath = points.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1]!.x} ${padT + innerH} L ${points[0]!.x} ${padT + innerH} Z`;

  return (
    <div className="space-y-10">
      {/* Sector selector pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Commercial asset index sectors">
        {MALAYSIA_ASSET_INDEX.map((series) => {
          const isSel = series.sector === active.sector;
          return (
            <button
              key={series.sector}
              type="button"
              role="tab"
              aria-selected={isSel}
              onClick={() => setSelectedSector(series.sector)}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                isSel
                  ? "border-forest bg-forest text-ivory"
                  : "border-line bg-surface text-ink hover:border-forest"
              }`}
            >
              {series.label}
            </button>
          );
        })}
      </div>

      {/* Main 12-column Chart + Liquidity KPIs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-line-strong bg-surface p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
            <div>
              <p className="rv-eyebrow">5-Year Residual Value Retention Curve</p>
              <h2 className="mt-0.5 font-display text-xl font-medium text-ink">{active.label}</h2>
            </div>
            <span className="rounded border border-amber-800/20 bg-status-pending-bg px-2.5 py-0.5 text-[11px] font-medium text-status-pending-fg">
              Illustrative Index Model
            </span>
          </div>

          <div className="mt-5 overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              role="img"
              aria-label={`Five-year residual depreciation curve for ${active.label}`}
              className="h-auto w-full min-w-[440px]"
            >
              {[100, 75, 50, 25, 0].map((tick) => {
                const y = padT + ((100 - tick) / 100) * innerH;
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#DFE4DD"
                      strokeDasharray={tick === 0 ? undefined : "3 3"}
                    />
                    <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#59655F">
                      {tick}%
                    </text>
                  </g>
                );
              })}

              <path d={areaPath} fill="#14231E" opacity="0.08" />
              <path d={linePath} fill="none" stroke="#14231E" strokeWidth="2.5" strokeLinejoin="round" />

              {points.map((p) => (
                <g key={p.year}>
                  <circle cx={p.x} cy={p.y} r="4.5" fill="#FFFFFF" stroke="#14231E" strokeWidth="2.2" />
                  <text
                    x={p.x}
                    y={p.y - 10}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill="#14231E"
                  >
                    {p.pct}%
                  </text>
                  <text
                    x={p.x}
                    y={chartH - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#59655F"
                  >
                    Yr {p.year}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Represents illustrative % of new Malaysian commercial replacement cost retained across
            well-maintained commercial fixtures. As live ReValue × Yes Sales deals close, this index
            recalibrates automatically from real Blind Bid Room &amp; completed transaction tapes.
          </p>
        </div>

        {/* Liquidity & Regional Supply/Demand Intelligence */}
        <div className="flex flex-col justify-between gap-5 rounded-xl border border-line bg-forest p-6 text-ivory lg:col-span-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sage">
              <TrendingUp className="h-3.5 w-3.5" /> Resale Liquidity Telemetry
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-ivory/15 bg-ivory/5 p-4">
                <span className="text-[11px] text-ivory/65">Liquidity Velocity Score</span>
                <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-sage">
                  {active.liquidityScore}
                  <span className="text-sm font-normal text-ivory/60">/100</span>
                </p>
              </div>
              <div className="rounded-lg border border-ivory/15 bg-ivory/5 p-4">
                <span className="text-[11px] text-ivory/65">Est. Dealer Turnaround</span>
                <p className="mt-1 font-display text-3xl font-semibold tabular-nums">
                  {active.typicalTurnoverDays}d
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-ivory/15 pt-4 text-xs">
              <div>
                <dt className="text-ivory/60">Primary supply surplus hubs</dt>
                <dd className="mt-0.5 font-medium text-ivory">{active.supplySurplusHubs.join(" · ")}</dd>
              </div>
              <div>
                <dt className="text-ivory/60">Peak buyer demand hubs</dt>
                <dd className="mt-0.5 font-medium text-sage">{active.peakDemandHubs.join(" · ")}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-ivory/15 pt-4">
            <Link
              href={`/marketplace?sector=${active.sector}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-ivory px-4 text-xs font-semibold text-forest hover:bg-sage"
            >
              Browse {active.label.split(" ")[0]} Catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/kit-builder"
              className="inline-flex h-10 items-center rounded-lg border border-ivory/30 px-4 text-xs font-medium text-ivory hover:border-ivory"
            >
              Build Fit-Out Kit
            </Link>
          </div>
        </div>
      </div>

      {/* Interstate Arbitrage Radar */}
      <section className="overflow-hidden rounded-xl border border-line-strong bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ivory px-6 py-4">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-forest" />
            <div>
              <h2 className="font-display text-lg font-medium text-ink">
                Malaysia Interstate Arbitrage Matrix (Illustrative Spread Model)
              </h2>
              <p className="text-xs text-muted">
                Klang Valley generates Malaysia’s deepest surplus supply; secondary hubs (Penang,
                JB, Kuantan, East Malaysia) often pay higher resale prices net of interstate lorry.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-line bg-ivory/60 text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Sector &amp; Lot Example</th>
                <th className="px-5 py-3 font-semibold">Origin → Destination</th>
                <th className="px-5 py-3 text-right font-semibold">Origin Wholesale</th>
                <th className="px-5 py-3 text-right font-semibold">Interstate Lorry</th>
                <th className="px-5 py-3 text-right font-semibold">Dest. Resale</th>
                <th className="px-5 py-3 text-right font-semibold">Illustrative Net Spread</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {MALAYSIA_ASSET_INDEX.map((row) => {
                const a = row.arbitrageExample;
                return (
                  <tr key={row.sector} className="hover:bg-ivory/50">
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-ink">{row.label}</span>
                      <p className="mt-0.5 text-[11px] text-muted">{a.asset}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink">
                      {a.originHub} → <strong>{a.destinationHub}</strong>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-muted">
                      {formatMyr(a.originWholesaleMyr)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-muted">
                      {formatMyr(a.interstateLorryMyr)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-ink">
                      {formatMyr(a.destinationResaleMyr)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-forest">
                      +{formatMyr(a.netSpreadMyr)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
