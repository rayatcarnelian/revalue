"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CatalogTier, MalaysiaRegion, SectorId } from "@/domain/types";

export interface QuoteBasketItem {
  id: string;
  tier: CatalogTier;
  title: string;
  quantity: number;
  unitLabel: string;
  indicativeMyr: number | null;
  sector?: SectorId;
}

export interface InquiryTarget {
  kind:
    | "quotation"
    | "inspection"
    | "collection-interest"
    | "on-demand-sourcing"
    | "quote-basket"
    | "general";
  assetId?: string | null;
  referenceId?: string | null;
  collectionId?: string | null;
  sector?: SectorId | null;
  defaultRegion?: MalaysiaRegion;
  subjectTitle: string;
  askingPriceMyr?: number | null;
  indicativeRangeLabel?: string | null;
  defaultQuantity?: number | null;
  defaultMessage?: string;
  basketItems?: QuoteBasketItem[];
}

export interface LocalInquiryRecord {
  id: string;
  kind: InquiryTarget["kind"];
  subjectTitle: string;
  assetId: string | null;
  collectionId: string | null;
  status: string;
  createdAt: string;
}

interface ToastState {
  id: number;
  message: string;
  actionHref?: string;
  actionLabel?: string;
}

interface PersistedTrayState {
  savedIds: string[];
  compareIds: string[];
  recentIds: string[];
  basket: QuoteBasketItem[];
  inquiries: LocalInquiryRecord[];
}

interface TrayContextValue {
  hydrated: boolean;
  savedIds: string[];
  compareIds: string[];
  recentIds: string[];
  basket: QuoteBasketItem[];
  inquiries: LocalInquiryRecord[];
  basketOpen: boolean;
  setBasketOpen: (open: boolean) => void;
  isSaved: (id: string) => boolean;
  isCompared: (id: string) => boolean;
  isInBasket: (id: string) => boolean;
  toggleSaved: (id: string, title?: string) => void;
  toggleCompare: (id: string, title?: string) => void;
  addToBasket: (item: QuoteBasketItem) => void;
  updateBasketQty: (id: string, qty: number) => void;
  removeFromBasket: (id: string) => void;
  clearBasket: () => void;
  clearCompare: () => void;
  clearSaved: () => void;
  recordViewed: (id: string) => void;
  inquiryTarget: InquiryTarget | null;
  openInquiry: (target: InquiryTarget) => void;
  closeInquiry: () => void;
  recordInquiry: (rec: LocalInquiryRecord) => void;
  notify: (message: string, action?: { href: string; label: string }) => void;
}

const STORAGE_KEY = "revalue.prototype.tray.v2";
const MAX_COMPARE = 3;
const MAX_RECENT = 8;

const DEFAULT_STATE: PersistedTrayState = {
  savedIds: [],
  compareIds: [],
  recentIds: [],
  basket: [],
  inquiries: [],
};

const TrayContext = createContext<TrayContextValue | null>(null);

export function TrayProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedTrayState>(DEFAULT_STATE);
  const [inquiryTarget, setInquiryTarget] = useState<InquiryTarget | null>(null);
  const [basketOpen, setBasketOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedTrayState>;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState({
          savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds.slice(0, 50) : [],
          compareIds: Array.isArray(parsed.compareIds)
            ? parsed.compareIds.slice(0, MAX_COMPARE)
            : [],
          recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds.slice(0, MAX_RECENT) : [],
          basket: Array.isArray(parsed.basket) ? parsed.basket.slice(0, 50) : [],
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries.slice(0, 30) : [],
        });
      }
    } catch {
      // Ignore storage access errors.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors.
    }
  }, [hydrated, state]);

  const notify = useCallback(
    (message: string, action?: { href: string; label: string }) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast({
        id: Date.now(),
        message,
        actionHref: action?.href,
        actionLabel: action?.label,
      });
      timerRef.current = setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    [],
  );

  const toggleSaved = useCallback(
    (id: string, title?: string) => {
      setState((prev) => {
        const exists = prev.savedIds.includes(id);
        const nextSaved = exists
          ? prev.savedIds.filter((x) => x !== id)
          : [id, ...prev.savedIds];
        queueMicrotask(() => {
          notify(
            exists
              ? `Removed ${title ?? id} from saved equipment.`
              : `Saved ${title ?? id} to shortlist.`,
            exists ? undefined : { href: "/saved", label: "View saved" },
          );
        });
        return { ...prev, savedIds: nextSaved };
      });
    },
    [notify],
  );

  const toggleCompare = useCallback(
    (id: string, title?: string) => {
      setState((prev) => {
        const exists = prev.compareIds.includes(id);
        if (exists) {
          queueMicrotask(() => notify(`Removed ${title ?? id} from comparison.`));
          return { ...prev, compareIds: prev.compareIds.filter((x) => x !== id) };
        }
        if (prev.compareIds.length >= MAX_COMPARE) {
          queueMicrotask(() =>
            notify(`Compare holds up to ${MAX_COMPARE} assets. Remove one to add ${title ?? id}.`, {
              href: "/compare",
              label: "Open compare",
            }),
          );
          return prev;
        }
        queueMicrotask(() =>
          notify(`Added ${title ?? id} to compare (${prev.compareIds.length + 1}/${MAX_COMPARE}).`, {
            href: "/compare",
            label: "Compare now",
          }),
        );
        return { ...prev, compareIds: [...prev.compareIds, id] };
      });
    },
    [notify],
  );

  const addToBasket = useCallback(
    (item: QuoteBasketItem) => {
      setState((prev) => {
        const existingIdx = prev.basket.findIndex((b) => b.id === item.id);
        const nextBasket =
          existingIdx >= 0
            ? prev.basket.map((b, idx) =>
                idx === existingIdx ? { ...b, quantity: b.quantity + item.quantity } : b,
              )
            : [...prev.basket, item];
        queueMicrotask(() =>
          notify(`Added ${item.title} to your Quote Basket (${nextBasket.length} line item${nextBasket.length === 1 ? "" : "s"}).`),
        );
        return { ...prev, basket: nextBasket };
      });
    },
    [notify],
  );

  const updateBasketQty = useCallback((id: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      basket: prev.basket.map((b) => (b.id === id ? { ...b, quantity: Math.max(1, qty) } : b)),
    }));
  }, []);

  const removeFromBasket = useCallback((id: string) => {
    setState((prev) => ({ ...prev, basket: prev.basket.filter((b) => b.id !== id) }));
  }, []);

  const clearBasket = useCallback(() => {
    setState((prev) => ({ ...prev, basket: [] }));
  }, []);

  const clearCompare = useCallback(() => {
    setState((prev) => ({ ...prev, compareIds: [] }));
  }, []);

  const clearSaved = useCallback(() => {
    setState((prev) => ({ ...prev, savedIds: [] }));
  }, []);

  const recordViewed = useCallback((id: string) => {
    setState((prev) => {
      if (prev.recentIds[0] === id) return prev;
      const next = [id, ...prev.recentIds.filter((x) => x !== id)].slice(0, MAX_RECENT);
      return { ...prev, recentIds: next };
    });
  }, []);

  const openInquiry = useCallback((target: InquiryTarget) => {
    setInquiryTarget(target);
  }, []);

  const closeInquiry = useCallback(() => {
    setInquiryTarget(null);
  }, []);

  const recordInquiry = useCallback((rec: LocalInquiryRecord) => {
    setState((prev) => ({
      ...prev,
      inquiries: [rec, ...prev.inquiries].slice(0, 30),
    }));
  }, []);

  const value = useMemo<TrayContextValue>(
    () => ({
      hydrated,
      savedIds: state.savedIds,
      compareIds: state.compareIds,
      recentIds: state.recentIds,
      basket: state.basket,
      inquiries: state.inquiries,
      basketOpen,
      setBasketOpen,
      isSaved: (id: string) => state.savedIds.includes(id),
      isCompared: (id: string) => state.compareIds.includes(id),
      isInBasket: (id: string) => state.basket.some((b) => b.id === id),
      toggleSaved,
      toggleCompare,
      addToBasket,
      updateBasketQty,
      removeFromBasket,
      clearBasket,
      clearCompare,
      clearSaved,
      recordViewed,
      inquiryTarget,
      openInquiry,
      closeInquiry,
      recordInquiry,
      notify,
    }),
    [
      hydrated,
      state,
      basketOpen,
      toggleSaved,
      toggleCompare,
      addToBasket,
      updateBasketQty,
      removeFromBasket,
      clearBasket,
      clearCompare,
      clearSaved,
      recordViewed,
      inquiryTarget,
      openInquiry,
      closeInquiry,
      recordInquiry,
      notify,
    ],
  );

  return (
    <TrayContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 bottom-20 z-50 flex max-w-sm flex-col items-end sm:right-6"
      >
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 rounded-lg border border-forest/20 bg-forest px-4 py-3 text-xs text-ivory shadow-lg transition-all duration-200"
          >
            <span className="leading-relaxed">{toast.message}</span>
            {toast.actionHref && toast.actionLabel && (
              <a
                href={toast.actionHref}
                className="shrink-0 rounded border border-sage/40 px-2 py-1 font-medium text-sage hover:bg-ivory/10"
              >
                {toast.actionLabel}
              </a>
            )}
          </div>
        )}
      </div>
    </TrayContext.Provider>
  );
}

export function useTray(): TrayContextValue {
  const ctx = useContext(TrayContext);
  if (!ctx) {
    throw new Error("useTray must be used within a TrayProvider");
  }
  return ctx;
}
