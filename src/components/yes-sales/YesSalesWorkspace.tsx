"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowUpRight,
  Banknote,
  Building2,
  CheckSquare,
  Command,
  FileSpreadsheet,
  Gavel,
  GitCompare,
  Handshake,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sparkles,
  Sun,
  Users,
  WalletCards,
  Zap,
} from "lucide-react";
import type { YesSalesWorkspaceSnapshot } from "@/server/repositories/local-demo-repository";
import type { AiGatewayStatus } from "@/server/ai/provider-gateway";
import type { FounderSession } from "@/server/auth/founder-session";
import { ReValueLogo } from "@/components/brand/ReValueLogo";
import type { YesSalesModule } from "./types";
import { SourcingDeskModule } from "./SourcingDeskModule";
import { AiIntelligenceModule } from "./AiIntelligenceModule";
import { AutopilotModule, BidRoomsModule } from "./EnterpriseOpsModules";
import {
  ApprovalsModule,
  CommunicationsModule,
  DealsModule,
  FinanceModule,
  ResearchImportsModule,
} from "./PipelineAndOpsModules";
import {
  AssetsModule,
  BuyersModule,
  MatchingModule,
  OverviewModule,
  PartnersModule,
  SellersModule,
  SettingsModule,
} from "./DirectoryAndMatchModules";

const NAV_ITEMS: { id: YesSalesModule; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "sourcing-desk", label: "Sourcing Desk", icon: Inbox },
  { id: "bid-rooms", label: "Blind Bid Rooms", icon: Gavel },
  { id: "autopilot", label: "SLA Autopilot & OS", icon: Zap },
  { id: "ai-intelligence", label: "AI Intelligence", icon: Sparkles },
  { id: "approvals", label: "Approval Queue", icon: CheckSquare },
  { id: "deals", label: "Deals", icon: WalletCards },
  { id: "matching", label: "Matching", icon: GitCompare },
  { id: "assets", label: "Assets", icon: Package },
  { id: "buyers", label: "Buyers", icon: Users },
  { id: "sellers", label: "Sellers", icon: Building2 },
  { id: "partners", label: "Partners", icon: Handshake },
  { id: "communications", label: "Communications", icon: MessageSquare },
  { id: "finance", label: "Finance", icon: Banknote },
  { id: "research", label: "Research Imports", icon: FileSpreadsheet },
  { id: "settings", label: "Settings", icon: Settings },
];

export function YesSalesWorkspace({
  initialSnapshot,
  gateway,
  authenticatedFounder,
  publicReValueUrl,
}: {
  initialSnapshot: YesSalesWorkspaceSnapshot;
  gateway: AiGatewayStatus;
  authenticatedFounder: FounderSession;
  publicReValueUrl: string;
}) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<YesSalesWorkspaceSnapshot>(initialSnapshot);
  const [activeMod, setActiveMod] = useState<YesSalesModule>("sourcing-desk");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dark, setDark] = useState(true);
  const [actor, setActor] = useState<"Founder A" | "Founder B">(
    authenticatedFounder.name === "Founder B" ? "Founder B" : "Founder A",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSignOut() {
    await fetch("/api/yes-sales/auth/logout", { method: "POST" });
    router.refresh();
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function runAction(
    payload: Record<string, unknown>,
    successMsg?: string,
  ): Promise<boolean> {
    setBusy(true);
    try {
      const res = await fetch("/api/yes-sales/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        snapshot?: YesSalesWorkspaceSnapshot;
      };
      if (!res.ok || !data.ok || !data.snapshot) {
        setNotice(data.error ?? "Action could not be completed.");
        return false;
      }
      setSnapshot(data.snapshot);
      if (successMsg) {
        setNotice(successMsg);
        setTimeout(() => setNotice(null), 3200);
      }
      return true;
    } catch {
      setNotice("Network error while persisting local workspace action.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  const pendingApprovalsCount = snapshot.approvals.filter((a) => a.decision === "pending").length;
  const openTicketsCount = snapshot.inquiries.filter(
    (i) => i.status === "submitted" || i.status === "sourcing-hunt",
  ).length;

  const runnerProps = {
    snapshot,
    actor,
    dark,
    searchQuery,
    busy,
    runAction,
    navigate: setActiveMod,
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === activeMod) ?? NAV_ITEMS[0]!;

  const commandResults = [
    ...NAV_ITEMS.map((n) => ({
      key: `mod-${n.id}`,
      group: "Modules",
      label: n.label,
      onSelect: () => {
        setActiveMod(n.id);
        setCmdOpen(false);
      },
    })),
    ...snapshot.inquiries.slice(0, 6).map((inq) => ({
      key: `inq-${inq.id}`,
      group: "Sourcing Desk Tickets",
      label: `${inq.id} — ${inq.businessName}`,
      onSelect: () => {
        setActiveMod("sourcing-desk");
        setSearchQuery(inq.id);
        setCmdOpen(false);
      },
    })),
    ...snapshot.assets.slice(0, 8).map((a) => ({
      key: `asset-${a.id}`,
      group: "Assets",
      label: `${a.id} — ${a.title} (${a.listingStatus})`,
      onSelect: () => {
        setActiveMod("assets");
        setSearchQuery(a.id);
        setCmdOpen(false);
      },
    })),
  ].filter((item) =>
    cmdQuery.trim()
      ? item.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
      : true,
  );

  return (
    <div
      className={`flex min-h-dvh ${
        dark ? "bg-[#111413] text-[#ECEEEB]" : "bg-ivory text-ink"
      }`}
    >
      {/* Collapsible Linear-style Sidebar */}
      <aside
        aria-label="Yes Sales navigation"
        className={`flex shrink-0 flex-col justify-between border-r transition-all duration-200 ${
          dark ? "border-white/10 bg-[#161918]" : "border-line bg-surface"
        } ${sidebarOpen ? "w-56" : "w-14"}`}
      >
        <div>
          <div
            className={`flex h-12 items-center justify-between border-b px-3 ${
              dark ? "border-white/10" : "border-line"
            }`}
          >
            {sidebarOpen && (
              <span className="flex items-center gap-2 font-display text-sm font-semibold tracking-tight">
                <ReValueLogo
                  variant={dark ? "light" : "dark"}
                  markOnly
                  className="h-5 w-5"
                />
                <span>YES SALES</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              className={`rounded p-1.5 ${dark ? "text-white/60 hover:text-white" : "text-muted hover:text-ink"}`}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="space-y-0.5 p-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeMod === item.id;
              const badge =
                item.id === "approvals" && pendingApprovalsCount > 0
                  ? pendingApprovalsCount
                  : item.id === "sourcing-desk" && openTicketsCount > 0
                    ? openTicketsCount
                    : null;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveMod(item.id)}
                  title={item.label}
                  className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "bg-forest text-ivory"
                      : dark
                        ? "text-white/70 hover:bg-white/5 hover:text-white"
                        : "text-ink/80 hover:bg-ivory hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {sidebarOpen && <span className="truncate">{item.label}</span>}
                  </span>
                  {sidebarOpen && badge !== null && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        active
                          ? "bg-ivory/20 text-ivory"
                          : "bg-amber-400/20 text-amber-300"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className={`border-t p-3 text-xs ${dark ? "border-white/10" : "border-line"}`}>
          <a
            href={publicReValueUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 font-medium text-[#97B39B] hover:underline"
          >
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            {sidebarOpen && <span>Public ReValue</span>}
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Operational Header Bar */}
        <header
          className={`flex h-12 flex-wrap items-center justify-between gap-3 border-b px-4 text-xs sm:px-6 ${
            dark ? "border-white/10 bg-[#161918]" : "border-line bg-surface"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={dark ? "text-white/50" : "text-muted"}>Yes Sales</span>
            <span className={dark ? "text-white/30" : "text-muted"}>/</span>
            <span className="font-semibold">{activeNav.label}</span>
            <span className="ml-2 hidden rounded border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300 md:inline">
              Private Founder OS · Synced to ReValue
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search
                className={`pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 ${
                  dark ? "text-white/40" : "text-muted"
                }`}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter current view…"
                className={`h-8 w-44 rounded border pr-2 pl-8 text-xs ${
                  dark
                    ? "border-white/10 bg-[#111413] text-white placeholder:text-white/40"
                    : "border-line bg-ivory text-ink placeholder:text-muted"
                }`}
              />
            </div>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className={`inline-flex h-8 items-center gap-1.5 rounded border px-2.5 text-[11px] font-medium ${
                dark
                  ? "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                  : "border-line bg-ivory text-ink"
              }`}
            >
              <Command className="h-3 w-3" />
              <span className="hidden md:inline">Command</span>
              <kbd className="font-mono text-[10px] opacity-70">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle workspace light or dark mode"
              className={`inline-flex h-8 w-8 items-center justify-center rounded border ${
                dark ? "border-white/15 bg-white/5 text-white/80" : "border-line bg-ivory text-ink"
              }`}
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <span className="hidden rounded border border-[#97B39B]/30 px-2 py-1 font-mono text-[10px] text-[#97B39B] lg:inline">
              {authenticatedFounder.name} · {authenticatedFounder.role}
            </span>

            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out of Yes Sales"
              className={`inline-flex h-8 items-center gap-1 rounded border px-2.5 text-[11px] font-medium transition-colors ${
                dark
                  ? "border-white/15 bg-white/5 text-white/75 hover:border-red-400/40 hover:text-red-300"
                  : "border-line bg-ivory text-ink hover:border-red-400 hover:text-red-700"
              }`}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Sign out</span>
            </button>
          </div>
        </header>

        {notice && (
          <div
            role="status"
            className="border-b border-emerald-500/30 bg-emerald-900/30 px-6 py-2 text-xs text-emerald-200"
          >
            {notice}
          </div>
        )}

        {/* Active Module Viewport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeMod === "overview" && <OverviewModule {...runnerProps} />}
          {activeMod === "sourcing-desk" && <SourcingDeskModule {...runnerProps} />}
          {activeMod === "bid-rooms" && (
            <BidRoomsModule {...runnerProps} publicReValueUrl={publicReValueUrl} />
          )}
          {activeMod === "autopilot" && <AutopilotModule {...runnerProps} />}
          {activeMod === "ai-intelligence" && (
            <AiIntelligenceModule {...runnerProps} gateway={gateway} />
          )}
          {activeMod === "buyers" && <BuyersModule {...runnerProps} />}
          {activeMod === "sellers" && <SellersModule {...runnerProps} />}
          {activeMod === "assets" && <AssetsModule {...runnerProps} />}
          {activeMod === "partners" && <PartnersModule {...runnerProps} />}
          {activeMod === "matching" && <MatchingModule {...runnerProps} />}
          {activeMod === "deals" && <DealsModule {...runnerProps} />}
          {activeMod === "communications" && <CommunicationsModule {...runnerProps} />}
          {activeMod === "approvals" && <ApprovalsModule {...runnerProps} />}
          {activeMod === "finance" && <FinanceModule {...runnerProps} />}
          {activeMod === "research" && <ResearchImportsModule {...runnerProps} />}
          {activeMod === "settings" && (
            <SettingsModule {...runnerProps} setActor={setActor} setDark={setDark} />
          )}
        </div>
      </div>

      {/* Global Cmd+K Command Palette */}
      <Dialog.Root open={cmdOpen} onOpenChange={setCmdOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-20 left-1/2 z-[60] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-white/15 bg-[#181C1B] text-white shadow-2xl">
            <Dialog.Title className="sr-only">Yes Sales Command Menu</Dialog.Title>
            <Dialog.Description className="sr-only">
              Jump quickly to any Yes Sales module, sourcing ticket or asset.
            </Dialog.Description>
            <div className="flex items-center border-b border-white/10 px-4">
              <Search className="h-4 w-4 text-white/50" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to module, asset ID (RV-xxxx), or ticket (INQ-xxxx)…"
                className="h-12 flex-1 bg-transparent px-3 text-sm text-white placeholder:text-white/45 focus:outline-none"
              />
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {commandResults.length === 0 ? (
                <p className="py-6 text-center text-xs text-white/50">No matching commands</p>
              ) : (
                commandResults.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={item.onSelect}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs text-white/85 hover:bg-white/10"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] text-white/45">{item.group}</span>
                  </button>
                ))
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
