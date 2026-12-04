import type { Metadata } from "next";
import { RecoveryCalculator } from "@/components/home/RecoveryCalculator";
import { SellerStudioWizard } from "@/components/sell/SellerStudioWizard";

export const metadata: Metadata = {
  title: "Seller Studio — Sell Surplus Equipment",
  description:
    "Multi-step Seller Studio for submitting single commercial lots or full-floor clearances into Yes Sales review.",
};

export default function SellPage() {
  return (
    <div className="rv-container py-10 lg:py-14">
      <div className="max-w-3xl pb-8">
        <p className="rv-eyebrow">Seller Studio · Approval-Gated Submission</p>
        <h1 className="rv-section-heading mt-2 text-ink">
          Recover value from commercial equipment your business no longer needs.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Submit a single surplus fixture or bundle an entire closing floor into one multi-asset
          clearance project. Equipment stays on your premises until terms are agreed, and no
          submission is published publicly until reviewed and approved inside Yes Sales.
        </p>
      </div>

      <SellerStudioWizard />

      <div className="mt-12">
        <RecoveryCalculator />
      </div>
    </div>
  );
}
