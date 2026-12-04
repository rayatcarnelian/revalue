import type { Metadata } from "next";
import { SourcingForm } from "@/components/home/SourcingForm";

export const metadata: Metadata = {
  title: "Source Equipment",
  description:
    "Submit a structured commercial equipment requirement for Klang Valley, Malaysia.",
};

export default function SourcePage() {
  return (
    <div className="rv-container py-10 lg:py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="rv-eyebrow">Smart Sourcing Request · Klang Valley</p>
          <h1 className="rv-section-heading mt-2 text-ink">
            Specify the commercial assets your business needs.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Instead of scrolling through unstructured classifieds, define your category, minimum
            quantity, acceptable condition and target ceiling in MYR. Yes Sales checks incoming
            seller clearances against your specification using deterministic matching criteria.
          </p>

          <dl className="mt-8 space-y-4 border-t border-line pt-6 text-xs">
            <div>
              <dt className="font-semibold text-ink">1. Structured specification</dt>
              <dd className="mt-1 leading-relaxed text-muted">
                Clear parameters reduce wasted site visits and unsuitable introductions.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">2. Deterministic rule matching</dt>
              <dd className="mt-1 leading-relaxed text-muted">
                No paid external AI API is required. Future semantic providers are isolated behind
                explicit adapter interfaces.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">3. Inspect before agreeing</dt>
              <dd className="mt-1 leading-relaxed text-muted">
                Matches are hypotheses until you inspect the equipment and confirm collection terms
                in writing.
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <SourcingForm />
        </div>
      </div>
    </div>
  );
}
