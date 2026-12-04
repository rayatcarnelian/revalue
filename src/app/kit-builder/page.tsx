import type { Metadata } from "next";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { generateSpaceToKitPlan } from "@/domain/ai-engine/space-kit-engine";
import { KitBuilderClient } from "@/components/kit/KitBuilderClient";

export const metadata: Metadata = {
  title: "AI Space-to-Kit Configurator",
  description:
    "Turn a plain-language Malaysian venue opening brief into a budget-optimized commercial equipment Bill of Materials with 3D volumetric lorry sizing and Scope-3 carbon savings.",
};

export default async function KitBuilderPage() {
  const [readyLots, refs] = await Promise.all([
    marketplaceRepo.listPublishedListings(),
    marketplaceRepo.listReferenceCatalog(),
  ]);

  const initialPlan = generateSpaceToKitPlan(
    "Opening a 40-seat specialty café in Bangsar with small prep kitchen, budget RM 18,000",
    readyLots,
    refs,
  );

  return (
    <div className="rv-container py-10 lg:py-14">
      <div className="max-w-3xl pb-8">
        <p className="rv-eyebrow">ReValue Copilot · Space-to-Kit Optimizer</p>
        <h1 className="rv-section-heading mt-2 text-ink">
          Turn one business brief into a complete commercial fit-out kit.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Instead of searching 15 separate equipment listings, describe your venue size, Malaysian
          region and target budget. ReValue optimizes a mixed Bill of Materials across Ready Lots
          and Malaysia On-Demand items, sizes the lorry load, and routes the entire kit to Yes Sales
          in one click.
        </p>
      </div>

      <KitBuilderClient initialPlan={initialPlan} />
    </div>
  );
}
