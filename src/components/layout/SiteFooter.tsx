"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReValueLogo } from "@/components/brand/ReValueLogo";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/yes-sales")) return null;

  return (
    <footer className="border-t border-line bg-forest text-ivory">
      <div className="rv-container py-14 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex items-center" aria-label="ReValue home">
              <ReValueLogo variant="light" className="h-8" />
            </Link>
            <p className="mt-3 font-display text-xl font-medium tracking-tight text-ivory">
              Value does not expire.
            </p>
            <p className="mt-1 text-sm text-sage">Better assets. Smarter business.</p>
            <p className="mt-5 max-w-md text-xs leading-relaxed text-ivory/75">
              ReValue is a proposed technology-enabled B2B commercial asset recovery, sourcing and
              resale venture focused initially on Klang Valley, Malaysia. ReValue does not currently
              own inventory, operate warehouses or provide technical installation services itself.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="text-xs font-semibold tracking-[0.11em] uppercase text-sage">
                Marketplace
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-ivory/85">
                <li>
                  <Link href="/marketplace" className="hover:text-white">
                    Explore equipment
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?category=restaurant-cafe" className="hover:text-white">
                    Restaurant &amp; café
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?category=commercial-furniture" className="hover:text-white">
                    Commercial furniture
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?category=stainless-steel" className="hover:text-white">
                    Stainless steel equipment
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?category=storage-shelving" className="hover:text-white">
                    Storage &amp; shelving
                  </Link>
                </li>
                <li>
                  <Link href="/kit-builder" className="hover:text-white">
                    AI Space-to-Kit Builder
                  </Link>
                </li>
                <li>
                  <Link href="/market-index" className="hover:text-white">
                    Malaysia Price Index
                  </Link>
                </li>
                <li>
                  <Link href="/clearances" className="hover:text-white">
                    Business clearances
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-[0.11em] uppercase text-sage">
                Services
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-ivory/85">
                <li>
                  <Link href="/sell" className="hover:text-white">
                    Sell surplus equipment
                  </Link>
                </li>
                <li>
                  <Link href="/source" className="hover:text-white">
                    Source equipment
                  </Link>
                </li>
                <li>
                  <Link href="/dealers" className="hover:text-white">
                    Dealer partnership
                  </Link>
                </li>
                <li>
                  <Link href="/saved" className="hover:text-white">
                    Saved shortlist
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="hover:text-white">
                    Compare assets
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-xs font-semibold tracking-[0.11em] uppercase text-sage">
                Governance &amp; Status
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-ivory/85">
                <li>
                  <Link href="/#how-it-works" className="hover:text-white">
                    How ReValue works
                  </Link>
                </li>
                <li>
                  <Link href="/#recovery-services" className="hover:text-white">
                    Recovery pathways
                  </Link>
                </li>
                <li>
                  <Link href="/market-index" className="hover:text-white">
                    Malaysia Price Index
                  </Link>
                </li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-ivory/65">
                Dedicated founder contact channels will be published only once entity registration
                and operating permissions are confirmed.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-ivory/15 pt-6 text-xs leading-relaxed text-ivory/65">
          <div className="flex flex-col justify-between gap-3 md:flex-row">
            <p>
              <strong>Pre-launch prototype status:</strong> No registered corporate entity, trading
              history, verified inventory, commercial partner or operational guarantee is claimed.
              All listings, sellers and photographs are illustrative examples.
            </p>
            <p className="shrink-0 text-ivory/55">
              Local prototype · No external data transmission
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
