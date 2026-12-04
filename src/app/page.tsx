import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Globe2, ShieldCheck } from "lucide-react";
import { HERO_IMAGE } from "@/server/demo-data/images";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { MALAYSIA_REGIONS, SECTORS } from "@/domain/vocabulary";
import { formatDate, formatMyr } from "@/domain/format";
import { HeroSearchForm } from "@/components/home/HeroSearchForm";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { ReferenceCard } from "@/components/marketplace/ReferenceCard";
import { RecoveryCalculator } from "@/components/home/RecoveryCalculator";
import { SourcingForm } from "@/components/home/SourcingForm";
import { EquipmentMedia } from "@/components/media/EquipmentMedia";
import { TriggerInquiryButton } from "@/components/marketplace/TriggerInquiryButton";

export default async function HomePage() {
  const [featured, collections, referenceCatalog, allPublished] = await Promise.all([
    marketplaceRepo.listFeaturedListings(8),
    marketplaceRepo.listPublishedCollections(),
    marketplaceRepo.listReferenceCatalog(),
    marketplaceRepo.listPublishedListings(),
  ]);

  // Curate 4 standout On-Demand Malaysia Reference items across diverse sectors for homepage preview
  const featuredRefs = [
    referenceCatalog.find((r) => r.id === "REF-201"),
    referenceCatalog.find((r) => r.id === "REF-101"),
    referenceCatalog.find((r) => r.id === "REF-401"),
    referenceCatalog.find((r) => r.id === "REF-901"),
  ].filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    <div>
      {/* ==================================================================== */}
      {/* 01 · EDITORIAL HERO (Elevated Mobile + Desktop Composition)          */}
      {/* ==================================================================== */}
      <section className="border-b border-line bg-ivory pt-6 pb-14 lg:pt-12 lg:pb-20">
        <div className="rv-container">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Editorial visual peeks right at the top on mobile for immediate visual authority */}
            <div className="order-1 lg:order-2 lg:col-span-6">
              <figure className="overflow-hidden rounded-xl border border-line bg-ivory-deep shadow-[var(--shadow-subtle)]">
                <div className="relative aspect-[16/9] w-full lg:aspect-[16/11]">
                  {HERO_IMAGE.src && (
                    <Image
                      src={HERO_IMAGE.src}
                      alt={HERO_IMAGE.alt}
                      width={HERO_IMAGE.width}
                      height={HERO_IMAGE.height}
                      priority
                      sizes="(max-width: 1024px) 100vw, 660px"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute top-3 left-3 rounded-md bg-forest/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-ivory">
                    Illustrative scene · Demonstration prototype
                  </span>
                </div>
                <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface px-4 py-2.5 text-xs text-muted">
                  <span>
                    Ready-to-inspect authorized lots + Malaysia-wide on-demand B2B sourcing.
                  </span>
                  <Link
                    href="/clearances/cafe-furniture-package-bangsar"
                    className="font-semibold text-forest hover:underline"
                  >
                    View demo package →
                  </Link>
                </figcaption>
              </figure>
            </div>

            <div className="order-2 lg:order-1 lg:col-span-6">
              <p className="rv-eyebrow">
                Malaysia B2B Commercial Asset Marketplace &amp; On-Demand Sourcing
              </p>
              <h1 className="rv-hero-heading mt-3.5 text-ink">
                Good equipment deserves a second business.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Recover value from surplus equipment. Source any commercial asset across Malaysia —
                from a single spare part or tray to an entire café, kitchen, retail store or
                warehouse floor.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/marketplace"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-forest px-6 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
                >
                  Explore equipment
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/kit-builder"
                  className="inline-flex h-12 items-center gap-2 rounded-lg border border-forest/35 bg-sage-tint px-5 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-ivory"
                >
                  AI Space-to-Kit Builder
                </Link>
                <Link
                  href="/sell"
                  className="inline-flex h-12 items-center rounded-lg border border-ink/25 bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
                >
                  Sell equipment
                </Link>
              </div>

              <div className="mt-7">
                <HeroSearchForm />
              </div>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5 text-xs">
                <div>
                  <dt className="text-muted">Ready lots (demo)</dt>
                  <dd className="mt-0.5 font-display text-sm font-semibold text-ink tabular-nums">
                    {allPublished.length} Asset Passports
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">On-demand catalog</dt>
                  <dd className="mt-0.5 font-display text-sm font-semibold text-ink tabular-nums">
                    {referenceCatalog.length} items · 10 sectors
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Geographic reach</dt>
                  <dd className="mt-0.5 font-display text-sm font-semibold text-ink">
                    All Malaysia
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 02 · ALL 10 MALAYSIA B2B SECTORS (ZERO DEAD-END DIRECTORY)           */}
      {/* ==================================================================== */}
      <section id="categories" className="border-b border-line py-16 lg:py-24">
        <div className="rv-container">
          <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="rv-eyebrow">01 / Nationwide Two-Tier Catalog · Zero Dead Ends</p>
              <h2 className="rv-section-heading mt-2 text-ink">
                Every commercial sector in Malaysia, one sourcing desk.
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-muted">
              Browse authorized <strong>Ready-to-Inspect Lots</strong> first, or request a{" "}
              <strong>24–72h On-Demand Sourcing Quote</strong> on any commercial item — small
              essentials or heavy equipment — powered privately by Yes Sales.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {SECTORS.map((sec, idx) => {
              const refCount = referenceCatalog.filter((r) => r.sector === sec.id).length;
              return (
                <Link
                  key={sec.id}
                  href={`/marketplace?sector=${sec.id}`}
                  className="group flex flex-col justify-between rounded-xl border border-line bg-surface p-4 transition-all duration-200 hover:border-forest hover:shadow-[var(--shadow-subtle)]"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span className="font-mono">{String(idx + 1).padStart(2, "0")}</span>
                      <span className="tabular-nums">{refCount}+ refs</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-medium leading-snug text-ink group-hover:text-forest">
                      {sec.shortLabel}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                      {sec.description}
                    </p>
                  </div>
                  <div className="mt-3.5 flex flex-wrap gap-1 border-t border-line pt-2.5 text-[10px] text-muted">
                    {sec.typicalExamples.slice(0, 2).map((ex) => (
                      <span key={ex} className="rounded bg-ivory px-1.5 py-0.5 text-ink/80">
                        {ex}
                      </span>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* All-Malaysia Region Bar + Instant Custom Request */}
          <div className="mt-8 flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface p-5 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                Malaysia Coverage:
              </span>
              {MALAYSIA_REGIONS.map((r) => (
                <Link
                  key={r.id}
                  href={`/marketplace?region=${r.id}`}
                  className="rounded-md border border-line bg-ivory px-2.5 py-1 font-medium text-ink hover:border-forest"
                >
                  {r.label.split(" (")[0]}
                </Link>
              ))}
            </div>

            <TriggerInquiryButton
              kind="on-demand-sourcing"
              subjectTitle="Custom B2B Equipment Sourcing Request (Malaysia)"
              label="Need something unlisted? Request quote →"
            />
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 03 · TIER 1 FEATURED READY LOTS (100% PHOTOGRAPHED SHOWCASE)         */}
      {/* ==================================================================== */}
      <section className="border-b border-line bg-surface/60 py-16 lg:py-24">
        <div className="rv-container">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="rv-eyebrow">02 / Tier 1 · Authorized Ready-to-Inspect Lots</p>
              <h2 className="rv-section-heading mt-2 text-ink">
                Structured listings with Asset Passports.
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted">
                Every Tier-1 demonstration lot includes an Asset Passport, disclosed defects,
                landed-cost guide, WhatsApp spec brief, 3-way comparison and direct quotation
                inquiry.
              </p>
            </div>
            <Link
              href="/marketplace?tier=ready-lot"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
            >
              View all {allPublished.length} Ready Lots
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((listing, idx) => (
              <ProductCard key={listing.id} listing={listing} priority={idx < 4} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 04 · TIER 2 ON-DEMAND MALAYSIA SOURCING SPOTLIGHT                    */}
      {/* ==================================================================== */}
      <section className="border-b border-line bg-ivory py-16 lg:py-24">
        <div className="rv-container">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="rv-eyebrow">03 / Tier 2 · Malaysia On-Demand Sourcing Catalog</p>
              <h2 className="rv-section-heading mt-2 text-ink">
                You request it. Yes Sales hunts it across Malaysia.
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted">
                Transparently badged reference items — not warehouse stock. Submit any single small
                item or multi-item Quote Basket and our team locates real dealer or closure options
                within 24–72 hours.
              </p>
            </div>
            <Link
              href="/marketplace?tier=on-demand-reference"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
            >
              Browse all {referenceCatalog.length} on-demand references
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredRefs.map((item) => (
              <ReferenceCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 05 · COMPLETE BUSINESS CLEARANCES                                    */}
      {/* ==================================================================== */}
      <section className="border-b border-line bg-surface/50 py-16 lg:py-24">
        <div className="rv-container">
          <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="rv-eyebrow">04 / Business Clearance Collections</p>
              <h2 className="rv-section-heading mt-2 text-ink">
                Acquire an entire floor, or inquire on individual lots.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <p className="text-sm leading-relaxed text-muted">
                Demonstration clearance collections show how closing, relocating or upgrading
                businesses group related assets under one coordinated handover date.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {collections.map((col) => {
              const savings =
                col.packagePriceMyr !== null ? col.itemsTotalMyr - col.packagePriceMyr : 0;
              return (
                <article
                  key={col.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface"
                >
                  <div>
                    <Link
                      href={`/clearances/${col.slug}`}
                      className="block aspect-[3/2] overflow-hidden"
                    >
                      <EquipmentMedia
                        image={col.heroImage}
                        fallbackDrawing={col.listings[0]?.drawing ?? "table-rect"}
                        sizes="(max-width: 768px) 100vw, 620px"
                        className="h-full w-full"
                        imageClassName="group-hover:scale-[1.02]"
                      />
                    </Link>

                    <div className="p-6 sm:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="rounded-md border border-amber-800/20 bg-status-pending-bg px-2 py-0.5 font-medium text-status-pending-fg">
                          Demonstration collection · Fictional seller
                        </span>
                        <span className="text-muted">{col.area}</span>
                      </div>

                      <Link href={`/clearances/${col.slug}`} className="mt-3 block">
                        <h3 className="font-display text-2xl font-medium text-ink group-hover:text-forest">
                          {col.title}
                        </h3>
                      </Link>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{col.summary}</p>

                      <ul className="mt-4 divide-y divide-line border-y border-line text-xs">
                        {col.listings.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-2 py-2 text-ink/90"
                          >
                            <span className="truncate">
                              <span className="font-mono text-muted">{item.id}</span> · {item.title}{" "}
                              ({item.quantity} {item.unitLabel})
                            </span>
                            <span className="shrink-0 font-medium tabular-nums">
                              {formatMyr(item.askingPriceMyr)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 bg-ivory/70 px-6 py-4 sm:px-7">
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-muted">
                        Package asking price
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-xl font-semibold text-forest tabular-nums">
                          {formatMyr(col.packagePriceMyr)}
                        </span>
                        {savings > 0 && (
                          <span className="text-xs text-muted tabular-nums">
                            (Individual lots total {formatMyr(col.itemsTotalMyr)})
                          </span>
                        )}
                      </div>
                      {col.clearanceDeadline && (
                        <span className="text-[11px] text-muted">
                          Target site clearance: {formatDate(col.clearanceDeadline)}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/clearances/${col.slug}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-forest px-4 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover"
                    >
                      Inspect package
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 06 · RECOVERY SERVICES + ILLUSTRATIVE CALCULATOR                     */}
      {/* ==================================================================== */}
      <section id="recovery-services" className="border-b border-line bg-forest py-16 text-ivory lg:py-24">
        <div className="rv-container">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.11em] uppercase text-sage">
                05 / Seller Recovery Services
              </p>
              <h2 className="rv-section-heading mt-3 text-ivory">
                Two clear pathways when equipment is no longer needed.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ivory/80">
                Equipment stays on your premises until a transaction is agreed. ReValue does not
                guarantee selling prices, recovery amounts or clearance timelines; every fee and
                responsibility is agreed in writing first.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/sell"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-ivory px-5 text-sm font-semibold text-forest hover:bg-sage"
                >
                  Open 9-step Seller Studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/dealers"
                  className="inline-flex h-11 items-center rounded-lg border border-ivory/30 px-5 text-sm font-medium text-ivory hover:border-ivory"
                >
                  Dealer buyback network
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
              <div className="flex flex-col justify-between rounded-xl border border-ivory/15 bg-ivory/5 p-6">
                <div>
                  <span className="font-mono text-xs text-sage">PATHWAY A · SPEED PRIORITY</span>
                  <h3 className="mt-2 font-display text-2xl font-medium text-ivory">
                    Quick Recovery
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ivory/80">
                    Connect eligible surplus furniture and fixtures with commercial equipment
                    dealers to prioritize clearance speed and single-lot removal.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-xs text-ivory/85">
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                      Suited to tight lease-end handovers or full floor closures
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                      Dealers inspect directly and bring their own lorry crew
                    </li>
                  </ul>
                </div>
                <p className="mt-6 border-t border-ivory/15 pt-3 text-[11px] text-ivory/60">
                  Proposed fee hypothesis: agreed referral fee (3–5% or fixed fee) on completed sale.
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-sage/35 bg-ivory/10 p-6">
                <div>
                  <span className="font-mono text-xs text-sage">PATHWAY B · PROCEEDS PRIORITY</span>
                  <h3 className="mt-2 font-display text-2xl font-medium text-ivory">
                    Maximum Recovery
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ivory/80">
                    Catalog authorized assets with an Asset Passport and market them to end buyers
                    across Malaysia to prioritize net seller proceeds.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-xs text-ivory/85">
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                      Structured inquiry screening, viewing coordination and offer comparison
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
                      Requires explicit seller authorization and founder approval before publication
                    </li>
                  </ul>
                </div>
                <p className="mt-6 border-t border-ivory/15 pt-3 text-[11px] text-ivory/60">
                  Proposed fee hypothesis: agreed managed-sale commission (8–15%) on completed sale.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <RecoveryCalculator />
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 07 · SOURCING SERVICE + HOW REVALUE WORKS                            */}
      {/* ==================================================================== */}
      <section id="sourcing" className="border-b border-line py-16 lg:py-24">
        <div className="rv-container">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="rv-eyebrow">06 / Smart Sourcing Service</p>
              <h2 className="rv-section-heading mt-2 text-ink">
                Need something specific? Send your brief straight to Yes Sales.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Whether you need one stainless tray or a complete restaurant fit-out anywhere in
                Malaysia, submit your specification. Yes Sales matches it deterministically against
                inventory and regional dealer buy/sell channels.
              </p>

              <div className="mt-6 space-y-3 border-t border-line pt-5 text-xs text-muted">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                  <p>
                    <strong className="text-ink">Equal handling for small &amp; large orders:</strong>{" "}
                    submit single items or multi-item lists without minimums.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                  <p>
                    <strong className="text-ink">Inspect before committing:</strong> every sourced
                    option includes condition disclosure and viewing arrangements.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SourcingForm compact />
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-ivory py-16 lg:py-24">
        <div className="rv-container">
          <div className="max-w-2xl">
            <p className="rv-eyebrow">07 / How ReValue × Yes Sales Works</p>
            <h2 className="rv-section-heading mt-2 text-ink">
              Demand-led sourcing meets verified asset recovery.
            </h2>
          </div>

          <ol className="mt-12 grid grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Submit requirements or equipment",
                body: "Buyers quote Ready Lots, On-Demand Reference items or custom parts; sellers submit assets through the 9-step Seller Studio.",
              },
              {
                step: "02",
                title: "Yes Sales hunts & qualifies",
                body: "Our sourcing desk matches buyer requests against authorized lots and regional Malaysian dealers, verifying condition and access.",
              },
              {
                step: "03",
                title: "Inspect & agree written terms",
                body: "Buyers inspect assets in person or via an independent provider. Pricing, fees and transport duties are confirmed in writing.",
              },
              {
                step: "04",
                title: "Coordinate collection across Malaysia",
                body: "Buyer and seller settle payment directly; dismantling and local or interstate lorry collection proceed under agreed terms.",
              },
            ].map((item) => (
              <li key={item.step}>
                <span className="font-display text-3xl font-medium text-forest tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-lg font-medium text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
