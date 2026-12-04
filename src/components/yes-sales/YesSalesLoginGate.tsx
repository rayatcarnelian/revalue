"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Lock, ShieldCheck } from "lucide-react";
import { ReValueLogo } from "@/components/brand/ReValueLogo";

export function YesSalesLoginGate({
  publicReValueUrl,
  showDemoHints,
}: {
  publicReValueUrl: string;
  showDemoHints: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/yes-sales/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Invalid founder credentials.");
        setSubmitting(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while verifying founder credentials.");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#111413] px-4 py-10 text-[#ECEEEB]">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <ReValueLogo variant="light" className="h-9" priority />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#97B39B]/30 bg-[#14231E] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#97B39B]">
            <Lock className="h-3 w-3" />
            Yes Sales · Private Operations Access
          </div>
          <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-white">
            Founder sign-in required
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-white/60">
            Yes Sales runs on an isolated private server separate from the public ReValue
            marketplace. Sign in with your founder credentials to access the Sourcing Desk, Blind
            Bid Rooms, Approval Queue, and Deals Pipeline.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="space-y-4 rounded-xl border border-white/10 bg-[#161918] p-6 shadow-2xl"
        >
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="ys-email" className="block text-xs font-medium text-white/80">
              Founder email
            </label>
            <input
              id="ys-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder-a@revalue.my"
              className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-[#111413] px-3 text-sm text-white placeholder:text-white/35 focus:border-[#97B39B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ys-password" className="block text-xs font-medium text-white/80">
              Access password
            </label>
            <input
              id="ys-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-[#111413] px-3 text-sm text-white placeholder:text-white/35 focus:border-[#97B39B] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-lg bg-forest text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover disabled:opacity-60"
          >
            {submitting ? "Verifying founder session…" : "Sign in to Yes Sales OS"}
          </button>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-white/45">
            <ShieldCheck className="h-3.5 w-3.5 text-[#97B39B]" />
            HMAC-signed HTTP-only session · Isolated from public storefront
          </div>
        </form>

        {showDemoHints && (
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs text-white/75">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              Local Dev Credentials (override via env vars before deploying)
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("founder-a@revalue.my");
                  setPassword("ReValueFounderA!2026");
                }}
                className="rounded-lg border border-white/10 bg-[#161918] p-2.5 text-left transition-colors hover:border-[#97B39B]/50"
              >
                <span className="block font-semibold text-white">Fill Founder A</span>
                <span className="mt-0.5 block font-mono text-[10px] text-white/55">
                  founder-a@revalue.my
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("founder-b@revalue.my");
                  setPassword("ReValueFounderB!2026");
                }}
                className="rounded-lg border border-white/10 bg-[#161918] p-2.5 text-left transition-colors hover:border-[#97B39B]/50"
              >
                <span className="block font-semibold text-white">Fill Founder B</span>
                <span className="mt-0.5 block font-mono text-[10px] text-white/55">
                  founder-b@revalue.my
                </span>
              </button>
            </div>
          </div>
        )}

        <div className="text-center text-xs text-white/50">
          Connected public marketplace:{" "}
          <a
            href={publicReValueUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-0.5 font-medium text-[#97B39B] hover:underline"
          >
            {publicReValueUrl}
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
