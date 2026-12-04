"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Cpu, ImagePlus, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import type { Area, CategoryId, ReportedCondition } from "@/domain/types";
import { AREAS, CATEGORIES, CONDITIONS, CONDITION_ORDER } from "@/domain/vocabulary";
import { formatMyr } from "@/domain/format";
import { parseMessySellerText } from "@/domain/ai-engine/intake-extractor";
import { analyzeLocalImageQuality, type PhotoCvReport } from "@/lib/canvas-photo-cv";
import { useTray } from "@/components/providers/TrayProvider";

interface DraftAssetItem {
  id: string;
  title: string;
  subtitle: string;
  category: CategoryId;
  manufacturer: string;
  model: string;
  material: string;
  quantity: number;
  unitLabel: string;
  condition: ReportedCondition;
  conditionNotes: string;
  knownDefectsText: string;
  askingPriceMyr: number;
  sellerMinimumMyr: string;
  widthCm: string;
  depthCm: string;
  heightCm: string;
  photoNames: string[];
}

interface StudioDraft {
  businessName: string;
  businessType: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  area: Area;
  preferredRoute: "quick-recovery" | "maximum-recovery" | "undecided";
  clearanceDeadline: string;
  collectionNotes: string;
  dismantlingNotes: string;
  ownershipDeclared: boolean;
  authorizationGranted: boolean;
  items: DraftAssetItem[];
}

const DRAFT_KEY = "revalue.seller.studio.draft.v1";

const STEPS = [
  "Business info",
  "Category",
  "Details & size",
  "Qty & defects",
  "Photos",
  "Price & route",
  "Collection",
  "Authorization",
  "Review",
] as const;

function makeEmptyItem(index: number): DraftAssetItem {
  return {
    id: `item-${index}`,
    title: "",
    subtitle: "",
    category: "stainless-steel",
    manufacturer: "",
    model: "",
    material: "",
    quantity: 1,
    unitLabel: "units",
    condition: "good",
    conditionNotes: "",
    knownDefectsText: "",
    askingPriceMyr: 1200,
    sellerMinimumMyr: "",
    widthCm: "",
    depthCm: "",
    heightCm: "",
    photoNames: [],
  };
}

const INITIAL_DRAFT: StudioDraft = {
  businessName: "",
  businessType: "Café / Restaurant",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  area: "Bangsar, Kuala Lumpur",
  preferredRoute: "maximum-recovery",
  clearanceDeadline: "",
  collectionNotes: "Ground-floor shop lot; buyer lorry access weekdays 10:00–17:00.",
  dismantlingNotes: "No dismantling required; freestanding items.",
  ownershipDeclared: false,
  authorizationGranted: false,
  items: [makeEmptyItem(1)],
};

export function SellerStudioWizard() {
  const { notify } = useTray();
  const [step, setStep] = useState<number>(0);
  const [draft, setDraft] = useState<StudioDraft>(INITIAL_DRAFT);
  const [activeItemIdx, setActiveItemIdx] = useState<number>(0);
  const [previewUrls, setPreviewUrls] = useState<Record<string, string[]>>({});
  const [cvReports, setCvReports] = useState<Record<string, PhotoCvReport[]>>({});
  const [pasteText, setPasteText] = useState<string>("");
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    sellerId: string;
    assetIds: string[];
    approvalIds: string[];
  } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StudioDraft>;
        if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setDraft({ ...INITIAL_DRAFT, ...parsed });
        }
      }
    } catch {
      // Ignore draft parse error.
    }
  }, []);

  const currentItem = draft.items[activeItemIdx] ?? draft.items[0]!;

  function updateItem(patch: Partial<DraftAssetItem>) {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item, idx) =>
        idx === activeItemIdx ? { ...item, ...patch } : item,
      ),
    }));
  }

  function addAnotherItem() {
    const nextIdx = draft.items.length;
    setDraft((prev) => ({
      ...prev,
      items: [...prev.items, makeEmptyItem(nextIdx + 1)],
    }));
    setActiveItemIdx(nextIdx);
    setStep(1);
    notify("Added a new asset slot to this clearance submission.");
  }

  function removeItem(idx: number) {
    if (draft.items.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
    setActiveItemIdx(Math.max(0, idx - 1));
  }

  function saveDraftLocally() {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      notify("Seller Studio draft saved in this browser.");
    } catch {
      notify("Unable to save draft to browser storage.");
    }
  }

  async function handleLocalFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 6);
    if (files.length === 0) return;
    const urls = files.map((f) => URL.createObjectURL(f));
    const names = files.map((f) => f.name);
    const reports = await Promise.all(urls.map((u) => analyzeLocalImageQuality(u)));
    setPreviewUrls((prev) => ({
      ...prev,
      [currentItem.id]: [...(prev[currentItem.id] ?? []), ...urls].slice(0, 6),
    }));
    setCvReports((prev) => ({
      ...prev,
      [currentItem.id]: [...(prev[currentItem.id] ?? []), ...reports].slice(0, 6),
    }));
    updateItem({ photoNames: [...currentItem.photoNames, ...names].slice(0, 6) });
    notify(`Analyzed ${reports.length} local photo(s) on-device for lighting & sharpness.`);
  }

  function handleSmartExtract() {
    if (pasteText.trim().length < 6) return;
    const extracted = parseMessySellerText(pasteText);
    setPasteNotice(extracted.confidenceNote);
    if (extracted.items.length === 0) return;

    const mapped: DraftAssetItem[] = extracted.items.map((ex, i) => ({
      id: `item-${Date.now()}-${i}`,
      title: ex.title,
      subtitle: `${ex.quantity} ${ex.unitLabel} · Extracted via local NLP`,
      category: ex.category,
      manufacturer: "",
      model: "",
      material: "",
      quantity: ex.quantity,
      unitLabel: ex.unitLabel,
      condition: ex.condition,
      conditionNotes: "Extracted from pasted clearance text — seller to verify.",
      knownDefectsText: ex.knownDefectsText,
      askingPriceMyr: ex.askingPriceMyr,
      sellerMinimumMyr: "",
      widthCm: ex.widthCm,
      depthCm: ex.depthCm,
      heightCm: ex.heightCm,
      photoNames: [],
    }));

    setDraft((prev) => ({
      ...prev,
      area: extracted.detectedArea ?? prev.area,
      preferredRoute: extracted.detectedUrgent ? "quick-recovery" : prev.preferredRoute,
      items: mapped,
    }));
    setActiveItemIdx(0);
    notify(`Auto-populated ${mapped.length} structured asset(s) into Seller Studio.`);
  }

  function attachSyntheticPhoto() {
    const sampleName = `sample-equipment-view-${currentItem.photoNames.length + 1}.jpg`;
    updateItem({ photoNames: [...currentItem.photoNames, sampleName].slice(0, 6) });
    notify("Attached synthetic demonstration photo placeholder (local only).");
  }

  function validateStep(currentStep: number): string | null {
    switch (currentStep) {
      case 0:
        if (draft.businessName.trim().length < 2) return "Enter your business name.";
        if (draft.contactName.trim().length < 2) return "Enter a contact person name.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contactEmail.trim())) {
          return "Enter a valid email address.";
        }
        if (draft.contactPhone.trim().length < 7) return "Enter a phone or WhatsApp number.";
        return null;
      case 2:
        if (currentItem.title.trim().length < 3) {
          return "Enter an equipment title (at least 3 characters).";
        }
        return null;
      case 3:
        if (!Number.isFinite(currentItem.quantity) || currentItem.quantity < 1) {
          return "Quantity must be at least 1.";
        }
        return null;
      case 5:
        if (!Number.isFinite(currentItem.askingPriceMyr) || currentItem.askingPriceMyr < 20) {
          return "Enter an asking price of at least RM 20.";
        }
        return null;
      case 6:
        if (draft.collectionNotes.trim().length < 6) {
          return "Describe site access and collection requirements.";
        }
        return null;
      case 7:
        if (!draft.ownershipDeclared || !draft.authorizationGranted) {
          return "Both ownership confirmation and review authorization are mandatory before submission.";
        }
        return null;
      default:
        return null;
    }
  }

  function goNext() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  async function handleFinalSubmit() {
    for (const checkStep of [0, 2, 3, 5, 6, 7]) {
      const err = validateStep(checkStep);
      if (err) {
        setStep(checkStep);
        setError(err);
        return;
      }
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/seller-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: draft.businessName,
          businessType: draft.businessType,
          contactName: draft.contactName,
          contactEmail: draft.contactEmail,
          contactPhone: draft.contactPhone,
          area: draft.area,
          preferredRoute: draft.preferredRoute,
          clearanceDeadline: draft.clearanceDeadline || null,
          collectionNotes: draft.collectionNotes,
          dismantlingNotes: draft.dismantlingNotes,
          ownershipDeclared: true,
          authorizationGranted: true,
          items: draft.items.map((item) => ({
            title: item.title,
            subtitle: item.subtitle,
            category: item.category,
            manufacturer: item.manufacturer || null,
            model: item.model || null,
            material: item.material || null,
            quantity: Number(item.quantity),
            unitLabel: item.unitLabel || "units",
            condition: item.condition,
            conditionNotes: item.conditionNotes,
            knownDefects: item.knownDefectsText
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean),
            askingPriceMyr: Number(item.askingPriceMyr),
            sellerMinimumMyr: item.sellerMinimumMyr.trim() ? Number(item.sellerMinimumMyr) : null,
            widthCm: item.widthCm.trim() ? Number(item.widthCm) : null,
            depthCm: item.depthCm.trim() ? Number(item.depthCm) : null,
            heightCm: item.heightCm.trim() ? Number(item.heightCm) : null,
            photoCount: item.photoNames.length,
          })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        sellerId?: string;
        assetIds?: string[];
        approvalIds?: string[];
      };
      if (!res.ok || !data.ok || !data.sellerId) {
        setError(data.error ?? "Submission validation failed.");
        setSubmitting(false);
        return;
      }
      window.localStorage.removeItem(DRAFT_KEY);
      setSubmitted({
        sellerId: data.sellerId,
        assetIds: data.assetIds ?? [],
        approvalIds: data.approvalIds ?? [],
      });
    } catch {
      setError("Could not record the local submission.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-900/20 bg-status-verified-bg p-6 text-status-verified-fg sm:p-8">
        <div className="flex items-center gap-2.5 font-display text-xl font-medium">
          <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
          Submission received — Held in Yes Sales Approval Queue
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed">
          Your equipment has <strong>not</strong> been published automatically. All submitted
          assets enter <code>in-review</code> status pending ownership verification and explicit
          founder approval in Yes Sales.
        </p>

        <dl className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-emerald-900/15 bg-surface p-4 text-xs text-ink sm:grid-cols-3">
          <div>
            <dt className="text-muted">Seller record ID</dt>
            <dd className="mt-0.5 font-mono font-semibold">{submitted.sellerId}</dd>
          </div>
          <div>
            <dt className="text-muted">Pending Asset Passport ID(s)</dt>
            <dd className="mt-0.5 font-mono font-semibold">{submitted.assetIds.join(", ")}</dd>
          </div>
          <div>
            <dt className="text-muted">Approval Queue ticket(s)</dt>
            <dd className="mt-0.5 font-mono font-semibold">{submitted.approvalIds.join(", ")}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/yes-sales"
            className="inline-flex h-11 items-center rounded-lg bg-forest px-5 text-xs font-semibold text-ivory hover:bg-forest-hover"
          >
            Review &amp; Approve in Yes Sales →
          </Link>
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setDraft(INITIAL_DRAFT);
              setStep(0);
            }}
            className="inline-flex h-11 items-center rounded-lg border border-forest/30 bg-surface px-5 text-xs font-semibold text-forest"
          >
            Start another submission
          </button>
        </div>
      </div>
    );
  }

  const totalAsking = draft.items.reduce((sum, i) => sum + (Number(i.askingPriceMyr) || 0), 0);

  return (
    <div className="rounded-xl border border-line-strong bg-surface p-6 shadow-[var(--shadow-subtle)] sm:p-8">
      {/* Progress indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
        <div>
          <p className="rv-eyebrow">
            Seller Studio · Step {step + 1} of {STEPS.length} — {STEPS[step]}
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium text-ink">
            Submit surplus commercial equipment
          </h2>
        </div>

        <button
          type="button"
          onClick={saveDraftLocally}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-ivory px-3 text-xs font-medium text-ink hover:border-forest"
        >
          <Save className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
          Save draft
        </button>
      </div>

      {/* Smart WhatsApp / Notes NLP Auto-Fill Panel */}
      <div className="mt-5 rounded-xl border border-forest/20 bg-ivory p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Smart Intake: Auto-fill multiple assets from a WhatsApp clearance message
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setPasteText(
                  "Kedai tutup Shah Alam urgent!\n20 bentwood chairs RM 75 each light scuffing\n2 stainless worktable 150x60x85cm RM 780 slight scratch on top\n1 double bowl sink 180x60cm RM 900",
                )
              }
              className="rounded border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink hover:border-forest"
            >
              Load sample Malaysian WhatsApp text
            </button>
            <span className="hidden items-center gap-1 font-mono text-[10px] text-muted sm:inline-flex">
              <Cpu className="h-3 w-3" /> Local NLP · Zero API
            </span>
          </div>
        </div>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
          <textarea
            rows={2}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder="Paste messy WhatsApp/Mudah list (e.g. '20 bentwood chairs RM 75 each, 2 stainless worktable 150x60x85cm RM 780')…"
            className="flex-1 rounded-lg border border-line bg-surface p-2.5 text-xs text-ink"
          />
          <button
            type="button"
            disabled={pasteText.trim().length < 6}
            onClick={handleSmartExtract}
            className="h-10 shrink-0 self-end rounded-lg bg-forest px-4 text-xs font-semibold text-ivory hover:bg-forest-hover disabled:opacity-45"
          >
            Extract &amp; auto-fill
          </button>
        </div>
        {pasteNotice && <p className="mt-2 font-medium text-forest">{pasteNotice}</p>}
      </div>

      {/* 9-Step bar */}
      <ol className="mt-5 grid grid-cols-3 gap-1.5 sm:grid-cols-9" aria-label="Submission progress">
        {STEPS.map((label, idx) => {
          const active = idx === step;
          const done = idx < step;
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => {
                  if (idx <= step) {
                    setError(null);
                    setStep(idx);
                  }
                }}
                className={`w-full rounded-md border px-2 py-1.5 text-left text-[11px] transition-colors ${
                  active
                    ? "border-forest bg-forest font-semibold text-ivory"
                    : done
                      ? "border-forest/30 bg-sage-tint text-forest"
                      : "border-line bg-ivory text-muted"
                }`}
              >
                <span className="block font-mono text-[10px]">0{idx + 1}</span>
                <span className="block truncate">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Multi-asset switcher for steps 1–5 */}
      {step >= 1 && step <= 5 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-ivory px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-muted">Clearance assets:</span>
            {draft.items.map((item, idx) => (
              <span key={item.id} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveItemIdx(idx)}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    idx === activeItemIdx
                      ? "bg-forest text-ivory"
                      : "border border-line bg-surface text-ink"
                  }`}
                >
                  #{idx + 1} {item.title || "Untitled lot"}
                </button>
                {draft.items.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove item ${idx + 1}`}
                    onClick={() => removeItem(idx)}
                    className="text-muted hover:text-status-caution-fg"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={addAnotherItem}
            className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add asset to clearance
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-900/25 bg-status-caution-bg px-4 py-3 text-xs font-medium text-status-caution-fg"
        >
          {error}
        </div>
      )}

      {/* Step Content */}
      <div className="mt-6 min-h-[260px]">
        {step === 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ss-biz-name" className="block text-xs font-medium text-ink">
                Business / outlet name *
              </label>
              <input
                id="ss-biz-name"
                type="text"
                value={draft.businessName}
                onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
                placeholder="e.g. Kopi Tepi Jalan Sdn Bhd (demo)"
                className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ss-biz-type" className="block text-xs font-medium text-ink">
                Business type *
              </label>
              <input
                id="ss-biz-type"
                type="text"
                value={draft.businessType}
                onChange={(e) => setDraft({ ...draft, businessType: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ss-contact-name" className="block text-xs font-medium text-ink">
                Authorized contact person *
              </label>
              <input
                id="ss-contact-name"
                type="text"
                value={draft.contactName}
                onChange={(e) => setDraft({ ...draft, contactName: e.target.value })}
                placeholder="Full name"
                className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ss-area" className="block text-xs font-medium text-ink">
                Equipment location *
              </label>
              <select
                id="ss-area"
                value={draft.area}
                onChange={(e) => setDraft({ ...draft, area: e.target.value as Area })}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
              >
                {AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ss-email" className="block text-xs font-medium text-ink">
                Email (kept strictly private in Yes Sales) *
              </label>
              <input
                id="ss-email"
                type="email"
                value={draft.contactEmail}
                onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                placeholder="owner@example.com"
                className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ss-phone" className="block text-xs font-medium text-ink">
                Phone / WhatsApp (kept private) *
              </label>
              <input
                id="ss-phone"
                type="tel"
                value={draft.contactPhone}
                onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                placeholder="012-000 0000"
                className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CATEGORIES.map((cat) => {
              const selected = currentItem.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => updateItem({ category: cat.id })}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? "border-forest bg-forest text-ivory"
                      : "border-line bg-ivory text-ink hover:border-forest"
                  }`}
                >
                  <p className="font-display text-base font-medium">{cat.label}</p>
                  <p className={`mt-1 text-xs ${selected ? "text-ivory/80" : "text-muted"}`}>
                    {cat.description}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ss-title" className="block text-xs font-medium text-ink">
                  Equipment title *
                </label>
                <input
                  id="ss-title"
                  type="text"
                  value={currentItem.title}
                  onChange={(e) => updateItem({ title: e.target.value })}
                  placeholder="e.g. Stainless steel prep worktables (150 cm)"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="ss-subtitle" className="block text-xs font-medium text-ink">
                  Short summary subtitle
                </label>
                <input
                  id="ss-subtitle"
                  type="text"
                  value={currentItem.subtitle}
                  onChange={(e) => updateItem({ subtitle: e.target.value })}
                  placeholder="e.g. Set of 3 · brushed finish · undershelf"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ss-maker" className="block text-xs font-medium text-ink">
                  Manufacturer (leave blank if unknown)
                </label>
                <input
                  id="ss-maker"
                  type="text"
                  value={currentItem.manufacturer}
                  onChange={(e) => updateItem({ manufacturer: e.target.value })}
                  placeholder="Unknown if blank"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="ss-model" className="block text-xs font-medium text-ink">
                  Model / pattern
                </label>
                <input
                  id="ss-model"
                  type="text"
                  value={currentItem.model}
                  onChange={(e) => updateItem({ model: e.target.value })}
                  placeholder="Unknown if blank"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="ss-material" className="block text-xs font-medium text-ink">
                  Primary material
                </label>
                <input
                  id="ss-material"
                  type="text"
                  value={currentItem.material}
                  onChange={(e) => updateItem({ material: e.target.value })}
                  placeholder="e.g. Stainless steel / Solid oak"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="ss-w" className="block text-xs font-medium text-ink">
                  Width (cm)
                </label>
                <input
                  id="ss-w"
                  type="number"
                  value={currentItem.widthCm}
                  onChange={(e) => updateItem({ widthCm: e.target.value })}
                  placeholder="e.g. 150"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ss-d" className="block text-xs font-medium text-ink">
                  Depth (cm)
                </label>
                <input
                  id="ss-d"
                  type="number"
                  value={currentItem.depthCm}
                  onChange={(e) => updateItem({ depthCm: e.target.value })}
                  placeholder="e.g. 60"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ss-h" className="block text-xs font-medium text-ink">
                  Height (cm)
                </label>
                <input
                  id="ss-h"
                  type="number"
                  value={currentItem.heightCm}
                  onChange={(e) => updateItem({ heightCm: e.target.value })}
                  placeholder="e.g. 85"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink tabular-nums"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ss-qty" className="block text-xs font-medium text-ink">
                  Quantity *
                </label>
                <input
                  id="ss-qty"
                  type="number"
                  min={1}
                  value={currentItem.quantity}
                  onChange={(e) => updateItem({ quantity: Number(e.target.value) })}
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ss-unit" className="block text-xs font-medium text-ink">
                  Unit label *
                </label>
                <input
                  id="ss-unit"
                  type="text"
                  value={currentItem.unitLabel}
                  onChange={(e) => updateItem({ unitLabel: e.target.value })}
                  placeholder="chairs / tables / units"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="ss-cond" className="block text-xs font-medium text-ink">
                  Seller-reported condition *
                </label>
                <select
                  id="ss-cond"
                  value={currentItem.condition}
                  onChange={(e) => updateItem({ condition: e.target.value as ReportedCondition })}
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
                >
                  {CONDITION_ORDER.map((c) => (
                    <option key={c} value={c}>
                      {CONDITIONS[c].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ss-cond-notes" className="block text-xs font-medium text-ink">
                Usage history &amp; overall condition notes
              </label>
              <textarea
                id="ss-cond-notes"
                rows={2}
                value={currentItem.conditionNotes}
                onChange={(e) => updateItem({ conditionNotes: e.target.value })}
                placeholder="e.g. Used in a bakery prep kitchen for 18 months; frames straight."
                className="mt-1 w-full rounded-lg border border-line bg-ivory p-3 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="ss-defects" className="block text-xs font-medium text-ink">
                Known defects (one per line — honest disclosure avoids failed viewings)
              </label>
              <textarea
                id="ss-defects"
                rows={3}
                value={currentItem.knownDefectsText}
                onChange={(e) => updateItem({ knownDefectsText: e.target.value })}
                placeholder={"Light surface scratches on top\nMissing one rubber foot cap"}
                className="mt-1 w-full rounded-lg border border-line bg-ivory p-3 text-sm text-ink"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-dashed border-line-strong bg-ivory p-6 text-center">
              <ImagePlus className="mx-auto h-7 w-7 text-forest" aria-hidden="true" />
              <p className="mt-2 font-display text-sm font-medium text-ink">
                Attach local equipment photographs (preview stays strictly in this browser)
              </p>
              <p className="mt-1 text-xs text-muted">
                No images are transmitted externally during the local prototype.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <label className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-forest px-4 text-xs font-semibold text-ivory hover:bg-forest-hover">
                  Select local images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleLocalFiles}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={attachSyntheticPhoto}
                  className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-4 text-xs font-medium text-ink hover:border-forest"
                >
                  Attach sample demo photo slot
                </button>
              </div>
            </div>

            {currentItem.photoNames.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {currentItem.photoNames.map((name, idx) => {
                  const preview = previewUrls[currentItem.id]?.[idx];
                  const cv = cvReports[currentItem.id]?.[idx];
                  return (
                    <div key={`${name}-${idx}`} className="rounded-lg border border-line bg-ivory p-2.5 text-xs">
                      {preview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={preview}
                          alt={name}
                          className="aspect-[4/3] w-full rounded object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center rounded bg-ivory-deep text-[11px] text-muted">
                          Synthetic demo image
                        </div>
                      )}
                      <p className="mt-1.5 truncate font-mono text-[10px] text-muted">{name}</p>
                      {cv && (
                        <div className="mt-1.5 space-y-0.5 border-t border-line pt-1.5 text-[10px]">
                          <p className="font-semibold text-forest">
                            Canvas CV: {cv.verdict} ({cv.width}×{cv.height}px)
                          </p>
                          <p className="text-muted">
                            Lighting: {cv.exposureLabel} · Focus: {cv.sharpnessLabel} ({cv.sharpnessScore}/100)
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ss-ask" className="block text-xs font-medium text-ink">
                  Asking price for this lot (MYR) *
                </label>
                <input
                  id="ss-ask"
                  type="number"
                  min={20}
                  step={50}
                  value={currentItem.askingPriceMyr}
                  onChange={(e) => updateItem({ askingPriceMyr: Number(e.target.value) })}
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm font-medium text-ink tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ss-min" className="block text-xs font-medium text-ink">
                  Private seller minimum (MYR, optional)
                </label>
                <input
                  id="ss-min"
                  type="number"
                  min={0}
                  step={50}
                  value={currentItem.sellerMinimumMyr}
                  onChange={(e) => updateItem({ sellerMinimumMyr: e.target.value })}
                  placeholder="Never shown publicly"
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ss-deadline" className="block text-xs font-medium text-ink">
                  Target clearance deadline
                </label>
                <input
                  id="ss-deadline"
                  type="date"
                  value={draft.clearanceDeadline}
                  onChange={(e) => setDraft({ ...draft, clearanceDeadline: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-line bg-ivory px-3 text-sm text-ink"
                />
              </div>
            </div>

            <fieldset>
              <legend className="text-xs font-medium text-ink">Preferred recovery pathway</legend>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  { id: "quick-recovery", title: "Quick Recovery", desc: "Dealer buyback introduction for speed" },
                  { id: "maximum-recovery", title: "Maximum Recovery", desc: "Market to end buyers for higher proceeds" },
                  { id: "undecided", title: "Recommend for me", desc: "Compare both routes after review" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        preferredRoute: opt.id as StudioDraft["preferredRoute"],
                      })
                    }
                    className={`rounded-lg border p-3 text-left text-xs ${
                      draft.preferredRoute === opt.id
                        ? "border-forest bg-forest text-ivory"
                        : "border-line bg-ivory text-ink"
                    }`}
                  >
                    <span className="block font-semibold">{opt.title}</span>
                    <span className="mt-0.5 block opacity-80">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="ss-collect" className="block text-xs font-medium text-ink">
                Site access, lift dimensions &amp; collection hours *
              </label>
              <textarea
                id="ss-collect"
                rows={3}
                value={draft.collectionNotes}
                onChange={(e) => setDraft({ ...draft, collectionNotes: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-ivory p-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ss-dismantle" className="block text-xs font-medium text-ink">
                Dismantling / disconnection requirements *
              </label>
              <textarea
                id="ss-dismantle"
                rows={2}
                value={draft.dismantlingNotes}
                onChange={(e) => setDraft({ ...draft, dismantlingNotes: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-ivory p-3 text-sm text-ink"
              />
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4 rounded-xl border border-line bg-ivory p-5">
            <p className="text-xs leading-relaxed text-muted">
              ReValue never publishes unauthorized equipment. Submissions require ownership
              declaration and founder approval inside Yes Sales before appearing publicly.
            </p>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={draft.ownershipDeclared}
                onChange={(e) => setDraft({ ...draft, ownershipDeclared: e.target.checked })}
                className="mt-1 h-4 w-4 accent-forest"
              />
              <span>
                I confirm that I have lawful ownership or written authority from the asset owner to
                offer this equipment for sale.
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={draft.authorizationGranted}
                onChange={(e) => setDraft({ ...draft, authorizationGranted: e.target.checked })}
                className="mt-1 h-4 w-4 accent-forest"
              />
              <span>
                I authorize ReValue to review this submission inside Yes Sales, discuss commercial
                terms with me, and publish approved non-sensitive information only after explicit
                approval.
              </span>
            </label>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-ivory p-4 text-xs">
              <div className="flex flex-wrap justify-between gap-2 border-b border-line pb-2.5">
                <div>
                  <p className="font-semibold text-ink">{draft.businessName}</p>
                  <p className="text-muted">
                    {draft.contactName} · {draft.area} · Route: {draft.preferredRoute}
                  </p>
                </div>
                <div className="text-right">
                  <span className="block text-muted">Combined asking</span>
                  <span className="font-display text-lg font-semibold text-forest tabular-nums">
                    {formatMyr(totalAsking)}
                  </span>
                </div>
              </div>

              <ul className="mt-3 divide-y divide-line">
                {draft.items.map((item, idx) => (
                  <li key={item.id} className="flex items-center justify-between gap-2 py-2">
                    <span>
                      <strong>#{idx + 1}</strong> {item.title} ({item.quantity} {item.unitLabel} ·{" "}
                      {CONDITIONS[item.condition].label})
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatMyr(item.askingPriceMyr)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={addAnotherItem}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add another asset to this clearance
              </button>
              <span className="text-[11px] text-muted">
                Held in Yes Sales Approval Queue · No automatic publication
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Step Footer Navigation */}
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => {
            setError(null);
            setStep((s) => Math.max(0, s - 1));
          }}
          className="h-10 rounded-lg border border-line bg-surface px-4 text-xs font-semibold text-ink disabled:opacity-40"
        >
          ← Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={goNext}
            className="h-10 rounded-lg bg-forest px-6 text-xs font-semibold text-ivory hover:bg-forest-hover"
          >
            Next: {STEPS[step + 1]} →
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleFinalSubmit}
            className="h-11 rounded-lg bg-forest px-6 text-xs font-semibold text-ivory hover:bg-forest-hover disabled:opacity-60"
          >
            {submitting
              ? "Submitting to Yes Sales…"
              : `Submit ${draft.items.length} asset(s) for review`}
          </button>
        )}
      </div>
    </div>
  );
}
