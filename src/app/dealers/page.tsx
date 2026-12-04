import type { Metadata } from "next";
import { TriggerInquiryButton } from "@/components/marketplace/TriggerInquiryButton";

export const metadata: Metadata = {
  title: "Dealer Partnership",
  description:
    "Pre-launch dealer referral and buyback collaboration overview for Klang Valley commercial equipment dealers.",
};

export default function DealersPage() {
  return (
    <div className="rv-container py-10 lg:py-14">
      <div className="max-w-3xl border-b border-line pb-8">
        <p className="rv-eyebrow">Dealer Network · Pre-Launch Exploration</p>
        <h1 className="rv-section-heading mt-2 text-ink">
          Qualified surplus leads for Klang Valley equipment dealers.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          ReValue is preparing a structured referral channel for established commercial kitchen,
          furniture and racking dealers who buy surplus stock with their own transport and
          refurbishment teams. No dealer partnership or commercial agreement is currently claimed.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {[
          {
            step: "01",
            title: "Structured purchasing criteria",
            body: "Tell us which categories you actively buy, what you reject (e.g. bespoke joinery or damaged boards), your collection radius and typical turnaround.",
          },
          {
            step: "02",
            title: "Pre-screened Quick Recovery lots",
            body: "When a closing or renovating business prioritizes speed over retail pricing, we organize dimensions, defect disclosures and access constraints before introducing the lead.",
          },
          {
            step: "03",
            title: "Direct inspection & settlement",
            body: "You inspect the equipment, agree price directly with the seller and collect with your crew. Proposed referral fees apply only when a purchase completes under written terms.",
          },
        ].map((card) => (
          <div key={card.step} className="rounded-xl border border-line bg-surface p-6">
            <span className="font-mono text-xs text-forest">{card.step}</span>
            <h2 className="mt-2 font-display text-xl font-medium text-ink">{card.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-6 sm:p-8">
        <div className="max-w-xl">
          <h2 className="font-display text-xl font-medium text-ink">
            Record demonstration dealer buyback criteria
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Test the local inquiry capture flow used during pilot conversations. Stored locally only
            — no external outreach is sent.
          </p>
        </div>
        <TriggerInquiryButton
          kind="general"
          subjectTitle="Dealer buyback partnership criteria (demonstration)"
          label="Register dealer criteria (demo)"
        />
      </div>
    </div>
  );
}
