"use client";

import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { CheckCircle2, X } from "lucide-react";
import type { MalaysiaRegion } from "@/domain/types";
import { MALAYSIA_REGIONS } from "@/domain/vocabulary";
import { formatMyr } from "@/domain/format";
import { useTray, type InquiryTarget } from "@/components/providers/TrayProvider";

const JOURNEY_STEPS = [
  { key: "submitted", label: "Request logged" },
  { key: "sourcing-hunt", label: "Yes Sales sourcing" },
  { key: "inspection", label: "Inspection / photos" },
  { key: "offer", label: "Written quotation" },
  { key: "collection", label: "Collection / lorry" },
  { key: "completed", label: "Completed" },
] as const;

export function InquiryDialog() {
  const { inquiryTarget, closeInquiry } = useTray();
  const open = Boolean(inquiryTarget);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && closeInquiry()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/55 backdrop-blur-[2px]" />
        {inquiryTarget && (
          <InquiryDialogBody
            key={`${inquiryTarget.kind}-${inquiryTarget.assetId ?? ""}-${inquiryTarget.referenceId ?? ""}-${inquiryTarget.subjectTitle}`}
            inquiryTarget={inquiryTarget}
          />
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function InquiryDialogBody({ inquiryTarget }: { inquiryTarget: InquiryTarget }) {
  const { closeInquiry, recordInquiry, clearBasket } = useTray();
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [region, setRegion] = useState<MalaysiaRegion>(
    inquiryTarget.defaultRegion ?? "klang-valley",
  );
  const [budgetMax, setBudgetMax] = useState<string>(
    inquiryTarget.askingPriceMyr ? String(inquiryTarget.askingPriceMyr) : "",
  );
  const [preferredContact, setPreferredContact] = useState<"email" | "phone" | "whatsapp">("whatsapp");
  const [quantity, setQuantity] = useState<string>(
    inquiryTarget.defaultQuantity ? String(inquiryTarget.defaultQuantity) : "",
  );
  const [message, setMessage] = useState(inquiryTarget.defaultMessage ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [simulatedStep, setSimulatedStep] = useState<number>(0);

  function resetAndClose() {
    closeInquiry();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!inquiryTarget) return;
    setError(null);
    setSubmitting(true);

    try {
      const qtyNum = quantity.trim() ? Number(quantity) : inquiryTarget.defaultQuantity ?? null;
      const budgetNum = budgetMax.trim() ? Number(budgetMax) : null;
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: inquiryTarget.kind,
          assetId: inquiryTarget.assetId ?? null,
          referenceId: inquiryTarget.referenceId ?? null,
          collectionId: inquiryTarget.collectionId ?? null,
          sector: inquiryTarget.sector ?? null,
          region,
          budgetMaxMyr: budgetNum !== null && Number.isFinite(budgetNum) ? budgetNum : null,
          basketItems: inquiryTarget.basketItems?.map((b) => ({
            id: b.id,
            tier: b.tier,
            title: b.title,
            quantity: b.quantity,
            indicativeMyr: b.indicativeMyr,
          })),
          name,
          businessName,
          email,
          phone,
          preferredContact,
          quantity: qtyNum !== null && Number.isFinite(qtyNum) ? qtyNum : null,
          message,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        inquiry?: { id: string; createdAt: string; status: string };
      };
      if (!res.ok || !data.ok || !data.inquiry) {
        setError(data.error ?? "Please check the highlighted fields and try again.");
        setSubmitting(false);
        return;
      }

      setSubmittedId(data.inquiry.id);
      setSimulatedStep(inquiryTarget.kind === "on-demand-sourcing" || inquiryTarget.kind === "quote-basket" ? 1 : 0);
      if (inquiryTarget.kind === "quote-basket") {
        clearBasket();
      }
      recordInquiry({
        id: data.inquiry.id,
        kind: inquiryTarget.kind,
        subjectTitle: inquiryTarget.subjectTitle,
        assetId: inquiryTarget.assetId ?? null,
        collectionId: inquiryTarget.collectionId ?? null,
        status: data.inquiry.status,
        createdAt: data.inquiry.createdAt,
      });
    } catch {
      setError("Could not save the local demonstration inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const headingByKind = {
    quotation: "Request non-binding quotation",
    inspection: "Request physical inspection",
    "collection-interest": "Express clearance package interest",
    "on-demand-sourcing": "Request Malaysia-wide sourcing quote",
    "quote-basket": "Submit Quote Basket for sourcing",
    general: "Submit commercial inquiry",
  } as const;

  return (
    <Dialog.Content className="fixed top-1/2 left-1/2 z-[60] max-h-[90dvh] w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-line bg-ivory p-6 shadow-2xl sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
            <div>
              <p className="rv-eyebrow">
                {inquiryTarget?.assetId
                  ? `Ready Lot ${inquiryTarget.assetId} · Routed to Yes Sales`
                  : inquiryTarget?.referenceId
                    ? `On-Demand Reference ${inquiryTarget.referenceId} · Sourced across Malaysia`
                    : "ReValue → Yes Sales Sourcing Desk"}
              </p>
              <Dialog.Title className="mt-1 font-display text-xl font-medium text-ink">
                {inquiryTarget ? headingByKind[inquiryTarget.kind] : "Inquiry"}
              </Dialog.Title>
              {inquiryTarget && (
                <Dialog.Description className="mt-1 text-xs text-muted">
                  {inquiryTarget.subjectTitle}
                  {inquiryTarget.indicativeRangeLabel
                    ? ` · Indicative market range: ${inquiryTarget.indicativeRangeLabel}`
                    : inquiryTarget.askingPriceMyr
                      ? ` · Reference ${formatMyr(inquiryTarget.askingPriceMyr)} (subject to confirmation)`
                      : ""}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close inquiry dialog"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:border-forest"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {submittedId ? (
            <div className="mt-5 space-y-5">
              <div className="rounded-lg border border-emerald-900/20 bg-status-verified-bg p-4 text-status-verified-fg">
                <div className="flex items-center gap-2 font-display text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Recorded locally as {submittedId} — Live inside Yes Sales Sourcing Desk
                </div>
                <p className="mt-1.5 text-xs leading-relaxed">
                  No external email or WhatsApp message was sent. Open{" "}
                  <a href="/yes-sales" className="font-semibold underline">
                    Yes Sales Sourcing Desk →
                  </a>{" "}
                  to match this request against Malaysian dealers, draft a WhatsApp quote, and
                  convert it into a deal.
                </p>
              </div>

              <div className="rounded-lg border border-line bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="rv-eyebrow">Simulated buyer journey preview</p>
                  <span className="text-[11px] text-muted">Interactive simulation</span>
                </div>
                <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {JOURNEY_STEPS.map((step, idx) => {
                    const reached = idx <= simulatedStep;
                    return (
                      <li key={step.key}>
                        <button
                          type="button"
                          onClick={() => setSimulatedStep(idx)}
                          className={`w-full rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${
                            reached
                              ? "border-forest bg-forest text-ivory"
                              : "border-line bg-ivory text-muted hover:border-line-strong"
                          }`}
                        >
                          <span className="block font-mono text-[10px] opacity-75">
                            0{idx + 1}
                          </span>
                          <span className="font-medium">{step.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="flex items-center justify-between gap-2.5">
                <a
                  href="/yes-sales"
                  className="rounded-lg border border-forest bg-surface px-4 py-2.5 text-xs font-semibold text-forest hover:bg-sage-tint"
                >
                  Open in Yes Sales Desk →
                </a>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="rounded-lg bg-forest px-5 py-2.5 text-sm font-medium text-ivory hover:bg-forest-hover"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-900/25 bg-status-caution-bg px-3.5 py-2.5 text-xs font-medium text-status-caution-fg"
                >
                  {error}
                </div>
              )}

              {inquiryTarget?.basketItems && inquiryTarget.basketItems.length > 0 && (
                <div className="rounded-lg border border-line bg-surface p-3 text-xs">
                  <p className="font-semibold text-ink">
                    Attached Quote Basket ({inquiryTarget.basketItems.length} line item
                    {inquiryTarget.basketItems.length === 1 ? "" : "s"})
                  </p>
                  <ul className="mt-1.5 space-y-1 text-muted">
                    {inquiryTarget.basketItems.map((b) => (
                      <li key={b.id} className="flex justify-between gap-2">
                        <span className="truncate">
                          {b.id} · {b.title}
                        </span>
                        <span className="shrink-0 font-mono">
                          ×{b.quantity} {b.unitLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-medium text-ink">
                    Your name *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aina Rahman"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="inq-biz" className="block text-xs font-medium text-ink">
                    Business name *
                  </label>
                  <input
                    id="inq-biz"
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Kedai Kopi Taman"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-email" className="block text-xs font-medium text-ink">
                    Work email *
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="demo@example.com"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="inq-phone" className="block text-xs font-medium text-ink">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 012-000 0000"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label htmlFor="inq-region" className="block text-xs font-medium text-ink">
                    Delivery / Site Region *
                  </label>
                  <select
                    id="inq-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value as MalaysiaRegion)}
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-xs text-ink"
                  >
                    {MALAYSIA_REGIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="inq-qty" className="block text-xs font-medium text-ink">
                    Quantity needed
                  </label>
                  <input
                    id="inq-qty"
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 1 or 20"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="inq-budget" className="block text-xs font-medium text-ink">
                    Target budget (MYR)
                  </label>
                  <input
                    id="inq-budget"
                    type="number"
                    min={0}
                    step={50}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-contact" className="block text-xs font-medium text-ink">
                  Preferred response channel
                </label>
                <select
                  id="inq-contact"
                  value={preferredContact}
                  onChange={(e) =>
                    setPreferredContact(e.target.value as "email" | "phone" | "whatsapp")
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink"
                >
                  <option value="whatsapp">WhatsApp (manual founder reply when live)</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone call</option>
                </select>
              </div>

              <div>
                <label htmlFor="inq-msg" className="block text-xs font-medium text-ink">
                  Exact specs, dimensions, timeline or site access notes *
                </label>
                <textarea
                  id="inq-msg"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us the size, brand preference, condition, or delivery date you need — whether it is 1 small part or a full outlet fit-out…"
                  className="mt-1 w-full rounded-lg border border-line bg-surface p-3 text-sm text-ink"
                />
              </div>

              <p className="rounded-lg border border-line bg-surface px-3 py-2 text-[11px] leading-relaxed text-muted">
                <strong>Honest sourcing disclosure:</strong> On-Demand Reference items are sourced
                through Malaysian dealers and closures upon request (typical 24–72h search) and are
                not held in a ReValue warehouse. All prototype submissions stay local.
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="h-10 rounded-lg border border-line bg-surface px-4 text-xs font-medium text-ink hover:border-forest"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 rounded-lg bg-forest px-5 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover disabled:opacity-60"
                >
                  {submitting ? "Routing to Yes Sales…" : "Submit quote request"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Content>
  );
}
