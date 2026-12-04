import type { Inquiry, MalaysiaRegion, Partner } from "@/domain/types";
import { REGION_LABEL, SECTOR_BY_ID } from "@/domain/vocabulary";

/**
 * Yes Sales Sourcing Playbook & Unit-Economics Profit Engine.
 * Generates copy-ready Grok / Google / Mudah / WhatsApp hunt commands and models
 * RM contribution per founder-hour so founders pick the highest-ROI execution path.
 */

export interface SourcingPlaybook {
  inquiryId: string;
  targetItemSummary: string;
  regionLabel: string;
  grokPrompt: string;
  googleMudahQuery: string;
  bahasaFacebookKeywords: string[];
  recommendedDealers: Partner[];
  unitEconomics: {
    estimatedGrossMyr: number;
    dealerReferralFeeMyr: number;
    managedResaleFeeMyr: number;
    sourcingSpreadMyr: number;
    estFounderHours: { quickReferral: number; managed: number };
    rmPerHourQuick: number;
    rmPerHourManaged: number;
    recommendedStrategy: string;
  };
}

export function buildYesSalesPlaybook(inquiry: Inquiry, partners: Partner[]): SourcingPlaybook {
  const region: MalaysiaRegion = inquiry.region ?? "klang-valley";
  const regionLabel = REGION_LABEL[region];
  const primaryHub = regionLabel.split(" (")[0]!;
  const sectorLabel = inquiry.sector ? SECTOR_BY_ID[inquiry.sector].label : "Commercial Equipment";

  const targetItemSummary =
    inquiry.basketItems && inquiry.basketItems.length > 0
      ? inquiry.basketItems.map((b) => `${b.title} (×${b.quantity})`).join(", ")
      : inquiry.message.slice(0, 110);

  const estimatedGrossMyr =
    inquiry.budgetMaxMyr && inquiry.budgetMaxMyr > 0
      ? inquiry.budgetMaxMyr
      : inquiry.basketItems && inquiry.basketItems.length > 0
        ? Math.max(
            500,
            inquiry.basketItems.reduce((s, b) => s + (b.indicativeMyr ?? 300) * b.quantity, 0),
          )
        : 2500;

  const dealerReferralFeeMyr = Math.round(estimatedGrossMyr * 0.05);
  const managedResaleFeeMyr = Math.round(estimatedGrossMyr * 0.1);
  const sourcingSpreadMyr = Math.round(estimatedGrossMyr * 0.12);

  const estHoursQuick = 0.75; // 45 min dealer WhatsApp + intro
  const estHoursManaged = estimatedGrossMyr >= 5000 ? 3.5 : 2.0;

  const rmPerHourQuick = Math.round(dealerReferralFeeMyr / estHoursQuick);
  const rmPerHourManaged = Math.round(managedResaleFeeMyr / estHoursManaged);

  const recommendedStrategy =
    estimatedGrossMyr >= 5000
      ? "Managed Resale / Full-Floor Concierge (10–12% fee) — highest RM total contribution"
      : estimatedGrossMyr >= 1200
        ? "Dealer Network Fast-Route (5% referral or wholesale spread) — highest RM/hour efficiency"
        : "Partner Dealer Catalog Fulfillment — fast WhatsApp handoff to protect founder hours";

  const dealers = partners
    .filter((p) => p.kind === "dealer")
    .sort((a, b) => {
      const aMatch = a.coverage.some((c) => regionLabel.toLowerCase().includes(c.toLowerCase().split(" ")[0]!)) ? 1 : 0;
      const bMatch = b.coverage.some((c) => regionLabel.toLowerCase().includes(c.toLowerCase().split(" ")[0]!)) ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  const cleanKeywords = targetItemSummary
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3)
    .slice(0, 5)
    .join(" ");

  return {
    inquiryId: inquiry.id,
    targetItemSummary,
    regionLabel,
    grokPrompt: `Find 10 active used commercial equipment dealers or business clearance listings in ${regionLabel}, Malaysia selling: "${targetItemSummary}" (${sectorLabel}). Return CSV with columns: company,record_type,area,category,source_url,verification_date. Separate facts from estimates. Do not contact anyone.`,
    googleMudahQuery: `site:mudah.my "${cleanKeywords}" "${primaryHub}" used OR terpakai`,
    bahasaFacebookKeywords: [
      `kedai tutup ${primaryHub} ${cleanKeywords}`,
      `terpakai ${cleanKeywords} ${primaryHub}`,
      `equipment clearance ${primaryHub}`,
    ],
    recommendedDealers: dealers,
    unitEconomics: {
      estimatedGrossMyr,
      dealerReferralFeeMyr,
      managedResaleFeeMyr,
      sourcingSpreadMyr,
      estFounderHours: { quickReferral: estHoursQuick, managed: estHoursManaged },
      rmPerHourQuick,
      rmPerHourManaged,
      recommendedStrategy,
    },
  };
}
