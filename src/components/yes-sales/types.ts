import type { YesSalesWorkspaceSnapshot } from "@/server/repositories/local-demo-repository";

export type YesSalesModule =
  | "overview"
  | "sourcing-desk"
  | "bid-rooms"
  | "autopilot"
  | "ai-intelligence"
  | "buyers"
  | "sellers"
  | "assets"
  | "partners"
  | "matching"
  | "deals"
  | "communications"
  | "approvals"
  | "finance"
  | "research"
  | "settings";

export interface ModuleActionRunner {
  snapshot: YesSalesWorkspaceSnapshot;
  actor: "Founder A" | "Founder B";
  dark: boolean;
  searchQuery: string;
  busy: boolean;
  runAction: (payload: Record<string, unknown>, successMsg?: string) => Promise<boolean>;
  navigate: (mod: YesSalesModule) => void;
}
