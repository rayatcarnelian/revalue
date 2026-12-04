import type { Metadata } from "next";
import { MarketIndexClient } from "@/components/index/MarketIndexClient";

export const metadata: Metadata = {
  title: "Malaysia Commercial Asset Price Index",
  description:
    "Illustrative 5-year residual depreciation curves, resale liquidity scores, and Malaysian interstate commercial equipment arbitrage benchmarks.",
};

export default function MarketIndexPage() {
  return (
    <div className="rv-container py-10 lg:py-14">
      <div className="max-w-3xl pb-8">
        <p className="rv-eyebrow">ReValue Data Moat · Illustrative Pre-Launch Index</p>
        <h1 className="rv-section-heading mt-2 text-ink">
          Malaysia Commercial Asset Price &amp; Residual Index
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Inspired by institutional equipment intelligence benchmarks (Rouse Analytics / Liquidity
          Services), this index tracks residual depreciation curves, resale velocity and interstate
          price spreads across Malaysia. Pre-launch values are illustrative baselines designed to
          recalibrate automatically as live Blind Bid Room data accumulates.
        </p>
      </div>

      <MarketIndexClient />
    </div>
  );
}
