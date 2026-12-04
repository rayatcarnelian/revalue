import type { PublicListing } from "@/domain/types";
import {
  AVAILABILITY,
  CONDITIONS,
  INSPECTION,
  OWNERSHIP_REVIEW,
  PHOTO_EVIDENCE,
  SELLER_AUTHORIZATION,
} from "@/domain/vocabulary";
import { formatDate } from "@/domain/format";
import {
  computeAssetIntelligence,
  computePassportIntegrityFingerprint,
} from "@/domain/ai-engine/pricing-intelligence";

/**
 * Section 08 — Trust Architecture: Asset Passport.
 * Displays strictly factual status labels backed by record state, tamper-evident DPP integrity
 * seal, and algorithmic Scope-3 embodied-carbon avoidance estimate.
 */
export function AssetPassportCard({ listing }: { listing: PublicListing }) {
  const { passport } = listing;
  const fingerprint = computePassportIntegrityFingerprint(listing);
  const intel = computeAssetIntelligence(listing);

  const rows = [
    { label: "Asset Passport ID", value: passport.assetId, mono: true },
    { label: "Digital Passport Integrity Seal", value: fingerprint, mono: true },
    {
      label: "Seller authorization",
      value: SELLER_AUTHORIZATION[passport.sellerAuthorization],
    },
    {
      label: "Ownership evidence review",
      value: OWNERSHIP_REVIEW[passport.ownershipReview],
    },
    {
      label: "Photographic evidence",
      value: PHOTO_EVIDENCE[passport.photoEvidence],
    },
    {
      label: "Reported condition",
      value: `Seller reported — ${CONDITIONS[listing.condition].label}`,
    },
    {
      label: "Independent inspection",
      value: INSPECTION[passport.inspection],
      highlight: passport.inspection === "independently-inspected",
    },
    {
      label: "Availability status",
      value: AVAILABILITY[passport.availability].label,
    },
    {
      label: "Circularity & Scope-3 estimate",
      value: `~${intel.avoidedCo2eKg.toLocaleString("en-MY")} kg CO₂e avoided vs. new manufacture (~${intel.estimatedMassKg} kg reused; algorithmic estimate)`,
    },
  ];

  return (
    <section
      aria-labelledby="asset-passport-heading"
      className="overflow-hidden rounded-xl border border-line-strong bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-forest px-5 py-4 text-ivory sm:px-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-sage">
            ReValue Trust Record
          </p>
          <h2 id="asset-passport-heading" className="mt-0.5 font-display text-lg font-medium">
            Asset Passport · {passport.assetId}
          </h2>
        </div>
        <span className="rounded-md border border-ivory/25 bg-ivory/10 px-2.5 py-1 font-mono text-xs text-ivory">
          Demonstration Record
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <dl className="divide-y divide-line border-b border-line text-sm">
          {rows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12 sm:items-baseline sm:gap-4"
            >
              <dt className="text-xs font-medium text-muted sm:col-span-5">{row.label}</dt>
              <dd
                className={`sm:col-span-7 ${
                  row.mono ? "font-mono text-xs font-semibold text-ink" : "text-sm text-ink"
                } ${row.highlight ? "font-semibold text-status-verified-fg" : ""}`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Inspection summary — rendered ONLY when an inspection record actually exists */}
        {passport.inspectionSummary ? (
          <div className="mt-4 rounded-lg border border-emerald-900/20 bg-status-verified-bg p-4 text-xs text-status-verified-fg">
            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
              <span>Recorded inspection summary ({passport.inspectionSummary.providerLabel})</span>
              <span>{formatDate(passport.inspectionSummary.inspectedOn)}</span>
            </div>
            <p className="mt-1.5 leading-relaxed">{passport.inspectionSummary.summary}</p>
          </div>
        ) : (
          <p className="mt-4 rounded-lg border border-line bg-ivory px-3.5 py-2.5 text-xs leading-relaxed text-muted">
            No independent physical inspection has been arranged for this asset. Condition and
            defect notes above come from the seller’s disclosure and should be verified in person
            before agreeing purchase terms.
          </p>
        )}

        {/* Source and update history */}
        <div className="mt-5">
          <h3 className="rv-eyebrow mb-2.5">Source &amp; update history</h3>
          <ol className="space-y-2 border-l border-line-strong pl-4 text-xs">
            {passport.history.map((evt, idx) => (
              <li key={`${evt.date}-${idx}`} className="relative">
                <span
                  className="absolute top-1.5 -left-[20.5px] h-2 w-2 rounded-full border border-forest bg-ivory"
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] text-muted">{formatDate(evt.date)}</span>
                <span className="mx-1.5 text-muted">·</span>
                <span className="text-ink">{evt.label}</span>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-5 border-t border-line pt-3.5 text-[11px] leading-relaxed text-muted">
          <strong>Privacy boundary:</strong> Seller identity, direct contact details, minimum
          acceptable proceeds and private ownership documents remain restricted inside Yes Sales and
          are never exposed on public Asset Passports.
        </p>
      </div>
    </section>
  );
}
