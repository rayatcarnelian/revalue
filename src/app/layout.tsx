import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { getAppSurface } from "@/lib/platform";
import { TrayProvider } from "@/components/providers/TrayProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CompareTrayBar } from "@/components/layout/CompareTrayBar";
import { QuoteBasketDrawer } from "@/components/layout/QuoteBasketDrawer";
import { InquiryDialog } from "@/components/layout/InquiryDialog";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "revalue. — Commercial Asset Recovery & Marketplace (Pre-Launch Prototype)",
    template: "%s · revalue.",
  },
  description:
    "Pre-launch demonstration marketplace for commercial asset recovery, sourcing and resale in Klang Valley, Malaysia. Value does not expire.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isYesSalesSurface = getAppSurface() === "yes-sales";

  if (isYesSalesSurface) {
    return (
      <html lang="en">
        <body className="min-h-dvh bg-[#111413] text-[#ECEEEB] antialiased">
          <TrayProvider>{children}</TrayProvider>
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col bg-ivory text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ivory"
        >
          Skip to main content
        </a>
        <TrayProvider>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <CompareTrayBar />
          <QuoteBasketDrawer />
          <InquiryDialog />
          <SiteFooter />
        </TrayProvider>
      </body>
    </html>
  );
}
