"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import type { CategoryId, ReportedCondition } from "@/domain/types";
import { AREAS, CATEGORIES, CONDITIONS, CONDITION_ORDER } from "@/domain/vocabulary";

export function SourcingForm({ compact = false }: { compact?: boolean }) {
  const [category, setCategory] = useState<CategoryId>("stainless-steel");
  const [description, setDescription] = useState("");
  const [quantityMin, setQuantityMin] = useState<number>(4);
  const [budgetMaxMyr, setBudgetMaxMyr] = useState<string>("2500");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [conditions, setConditions] = useState<ReportedCondition[]>(["excellent", "good"]);
  const [requiredBy, setRequiredBy] = useState<string>("");
  const [canCollect, setCanCollect] = useState<boolean>(true);
  const [contactName, setContactName] = useState<string>("");
  const [businessName, setBusinessName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [preferredContact, setPreferredContact] = useState<"email" | "phone" | "whatsapp">("email");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ requirementId: string; matchedCount: number } | null>(
    null,
  );

  function toggleCondition(cond: ReportedCondition) {
    setConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const budget = budgetMaxMyr.trim() ? Number(budgetMaxMyr) : null;
      const res = await fetch("/api/sourcing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          description,
          quantityMin: Number(quantityMin),
          budgetMaxMyr: budget !== null && Number.isFinite(budget) ? budget : null,
          area,
          acceptableConditions: conditions,
          requiredBy: requiredBy.trim() || null,
          canCollect,
          contactName,
          businessName,
          email,
          preferredContact,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        requirementId?: string;
        matchedCount?: number;
      };
      if (!res.ok || !data.ok || !data.requirementId) {
        setError(data.error ?? "Please verify all required fields.");
        setSubmitting(false);
        return;
      }
      setResult({
        requirementId: data.requirementId,
        matchedCount: data.matchedCount ?? 0,
      });
    } catch {
      setError("Could not record the local demonstration sourcing request.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-xl border border-emerald-900/20 bg-status-verified-bg p-6 text-status-verified-fg">
        <div className="flex items-center gap-2 font-display text-lg font-medium">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          Requirement {result.requirementId} saved locally
        </div>
        <p className="mt-2 text-sm leading-relaxed">
          Deterministic rule check found{" "}
          <strong>{result.matchedCount} demonstration listing(s)</strong> in the{" "}
          <strong>{CATEGORIES.find((c) => c.id === category)?.label}</strong> category matching your
          condition and budget ceiling.
        </p>
        <p className="mt-2 text-xs opacity-85">
          Local prototype notice: no external transmission occurred. Your requirement is now queued
          in the local Yes Sales repository for demonstration matching.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link
            href={`/marketplace?category=${category}`}
            className="rounded-lg bg-forest px-4 py-2 text-xs font-semibold text-ivory hover:bg-forest-hover"
          >
            Browse matching category →
          </Link>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="rounded-lg border border-forest/30 bg-ivory px-4 py-2 text-xs font-medium text-forest"
          >
            Submit another requirement
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-line bg-surface p-6 shadow-[var(--shadow-subtle)] sm:p-7"
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-900/25 bg-status-caution-bg px-3.5 py-2.5 text-xs font-medium text-status-caution-fg"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="src-category" className="block text-xs font-medium text-ink">
            Equipment category *
          </label>
          <select
            id="src-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryId)}
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="src-location" className="block text-xs font-medium text-ink">
            Target Klang Valley area *
          </label>
          <select
            id="src-location"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          >
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="src-desc" className="block text-xs font-medium text-ink">
          Requirement specification (dimensions, material, intended use) *
        </label>
        <textarea
          id="src-desc"
          rows={compact ? 2 : 3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Four 150 cm brushed stainless steel prep tables with undershelf for a central kitchen expansion…"
          className="mt-1 w-full rounded-lg border border-line bg-ivory p-3 text-sm text-ink"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="src-qty" className="block text-xs font-medium text-ink">
            Minimum quantity *
          </label>
          <input
            id="src-qty"
            type="number"
            min={1}
            value={quantityMin}
            onChange={(e) => setQuantityMin(Number(e.target.value))}
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="src-budget" className="block text-xs font-medium text-ink">
            Maximum budget (MYR)
          </label>
          <input
            id="src-budget"
            type="number"
            min={100}
            step={100}
            value={budgetMaxMyr}
            onChange={(e) => setBudgetMaxMyr(e.target.value)}
            placeholder="e.g. 2500"
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="src-date" className="block text-xs font-medium text-ink">
            Required by date
          </label>
          <input
            id="src-date"
            type="date"
            value={requiredBy}
            onChange={(e) => setRequiredBy(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          />
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className="text-xs font-medium text-ink">
          Acceptable seller-reported conditions *
        </legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {CONDITION_ORDER.map((c) => {
            const active = conditions.includes(c);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => toggleCondition(c)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-forest bg-forest text-ivory"
                    : "border-line bg-ivory text-ink hover:border-forest"
                }`}
              >
                {CONDITIONS[c].label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="src-name" className="block text-xs font-medium text-ink">
            Contact name *
          </label>
          <input
            id="src-name"
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Your name"
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          />
        </div>
        <div>
          <label htmlFor="src-biz" className="block text-xs font-medium text-ink">
            Business name *
          </label>
          <input
            id="src-biz"
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Operating business"
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          />
        </div>
        <div>
          <label htmlFor="src-email" className="block text-xs font-medium text-ink">
            Email *
          </label>
          <input
            id="src-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="demo@example.com"
            className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
        <div className="flex flex-wrap items-center gap-4 text-xs text-ink">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={canCollect}
              onChange={(e) => setCanCollect(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
            Can arrange own collection vehicle
          </label>
          <label className="inline-flex items-center gap-1.5 text-muted">
            <span>Prefer:</span>
            <select
              value={preferredContact}
              onChange={(e) =>
                setPreferredContact(e.target.value as "email" | "phone" | "whatsapp")
              }
              className="rounded border border-line bg-ivory px-2 py-1 text-xs text-ink"
            >
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="phone">Phone</option>
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="h-10 rounded-lg bg-forest px-5 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover disabled:opacity-60"
        >
          {submitting ? "Saving requirement…" : "Submit sourcing brief (demo)"}
        </button>
      </div>
    </form>
  );
}
