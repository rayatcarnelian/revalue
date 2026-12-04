import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAppSurface, getPublicReValueOrigin } from "@/lib/platform";
import {
  getFounderSession,
  isUsingDefaultDemoCredentials,
} from "@/server/auth/founder-session";
import { repository } from "@/server/repositories/local-demo-repository";
import { getAiGatewayStatus } from "@/server/ai/provider-gateway";
import { YesSalesLoginGate } from "@/components/yes-sales/YesSalesLoginGate";
import { YesSalesWorkspace } from "@/components/yes-sales/YesSalesWorkspace";

export const metadata: Metadata = {
  title: "Yes Sales — Private Commercial Operating System",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function YesSalesPage() {
  // Never serve Yes Sales on the public ReValue surface.
  if (getAppSurface() === "revalue") {
    notFound();
  }

  const publicReValueUrl = getPublicReValueOrigin();
  const session = await getFounderSession();

  if (!session) {
    return (
      <YesSalesLoginGate
        publicReValueUrl={publicReValueUrl}
        showDemoHints={isUsingDefaultDemoCredentials()}
      />
    );
  }

  const snapshot = await repository.getWorkspaceSnapshot();
  const gateway = getAiGatewayStatus();
  return (
    <YesSalesWorkspace
      initialSnapshot={snapshot}
      gateway={gateway}
      authenticatedFounder={session}
      publicReValueUrl={publicReValueUrl}
    />
  );
}
