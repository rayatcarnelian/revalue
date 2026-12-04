import type { Metadata } from "next";
import { repository } from "@/server/repositories/local-demo-repository";
import { getAiGatewayStatus } from "@/server/ai/provider-gateway";
import { YesSalesWorkspace } from "@/components/yes-sales/YesSalesWorkspace";

export const metadata: Metadata = {
  title: "Yes Sales — Sourcing Desk & Commercial OS (Demo)",
};

export const dynamic = "force-dynamic";

export default async function YesSalesPage() {
  const snapshot = await repository.getWorkspaceSnapshot();
  const gateway = getAiGatewayStatus();
  return <YesSalesWorkspace initialSnapshot={snapshot} gateway={gateway} />;
}
