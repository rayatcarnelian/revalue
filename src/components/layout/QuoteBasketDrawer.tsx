"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { formatMyr } from "@/domain/format";
import { computeLorryPacking } from "@/domain/ai-engine/spatial-logistics";
import { useTray } from "@/components/providers/TrayProvider";

/**
 * Multi-item B2B Quote Basket (RFQ Cart).
 * Works cleanly for 1 small item OR a 20-line commercial fit-out, with zero bundling pressure.
 */
export function QuoteBasketDrawer() {
  const {
    hydrated,
    basket,
    basketOpen,
    setBasketOpen,
    updateBasketQty,
    removeFromBasket,
    clearBasket,
    openInquiry,
  } = useTray();

  const items = hydrated ? basket : [];
  const estTotal = items.reduce(
    (sum, item) => sum + (item.indicativeMyr ? item.indicativeMyr * item.quantity : 0),
    0,
  );
  const lorry =
    items.length > 0
      ? computeLorryPacking(
          items.map((item) => ({
            volumeM3Each:
              item.sector === "spare-parts" || item.sector === "smallwares-fixtures"
                ? 0.08
                : item.tier === "ready-lot"
                  ? 1.45
                  : 0.75,
            weightKgEach:
              item.sector === "spare-parts" || item.sector === "smallwares-fixtures"
                ? 6
                : item.tier === "ready-lot"
                  ? 85
                  : 42,
            quantity: item.quantity,
          })),
        )
      : null;

  function submitBasketForQuote() {
    if (items.length === 0) return;
    setBasketOpen(false);
    openInquiry({
      kind: "quote-basket",
      subjectTitle:
        items.length === 1
          ? items[0]!.title
          : `${items.length} B2B items (${items[0]!.title} + ${items.length - 1} more)`,
      askingPriceMyr: estTotal > 0 ? estTotal : null,
      basketItems: items,
      defaultMessage: `Requesting sourcing options and quotation for:\n${items
        .map((i) => `- ${i.id}: ${i.title} (Qty ${i.quantity} ${i.unitLabel})`)
        .join("\n")}`,
    });
  }

  return (
    <Dialog.Root open={basketOpen} onOpenChange={setBasketOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-[60] flex w-full max-w-md flex-col justify-between border-l border-line bg-ivory p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
            <div>
              <p className="rv-eyebrow">Malaysia B2B RFQ</p>
              <Dialog.Title className="mt-0.5 font-display text-xl font-medium text-ink">
                Quote Basket ({items.length})
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-muted">
                Submit a single item or combine multiple Ready Lots and On-Demand items into one
                Yes Sales sourcing request.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close Quote Basket"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="my-4 flex-1 overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface p-8 text-center">
                <ShoppingBag className="h-7 w-7 text-muted" aria-hidden="true" />
                <p className="mt-3 font-display text-base font-medium text-ink">
                  Your Quote Basket is empty
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Add any Ready Lot or On-Demand Malaysia item — small or large — to request one
                  consolidated quotation.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-line bg-surface p-4 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] text-muted">
                          {item.id} ·{" "}
                          {item.tier === "ready-lot" ? "Ready Lot" : "Sourced on Request"}
                        </span>
                        <p className="mt-0.5 font-display text-sm font-medium text-ink">
                          {item.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBasket(item.id)}
                        aria-label={`Remove ${item.title} from Quote Basket`}
                        className="rounded p-1 text-muted hover:bg-ivory hover:text-ink"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-line bg-ivory p-0.5">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.title}`}
                          onClick={() => updateBasketQty(item.id, item.quantity - 1)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded text-ink hover:bg-surface"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-8 text-center font-medium tabular-nums text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.title}`}
                          onClick={() => updateBasketQty(item.id, item.quantity + 1)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded text-ink hover:bg-surface"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-medium text-muted tabular-nums">
                        {item.indicativeMyr
                          ? `Indicative ~${formatMyr(item.indicativeMyr * item.quantity)}`
                          : "Quote on request"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-line pt-4">
            {lorry && (
              <div className="mb-3 rounded-lg border border-line bg-surface p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
                    <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                    {lorry.vehicleClass}
                  </span>
                  <span className="font-mono text-[11px] text-muted tabular-nums">
                    {lorry.estimatedVolumeM3} m³ ({lorry.fillPercent}% fill) · ~{lorry.estimatedWeightKg} kg
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ivory-deep">
                  <div
                    className="h-full rounded-full bg-forest transition-all duration-300"
                    style={{ width: `${lorry.fillPercent}%` }}
                  />
                </div>
              </div>
            )}
            {items.length > 0 && (
              <div className="mb-3 flex items-baseline justify-between text-xs">
                <span className="text-muted">Indicative basket reference</span>
                <span className="font-display text-lg font-semibold text-ink tabular-nums">
                  {estTotal > 0 ? `~${formatMyr(estTotal)}` : "Upon sourcing"}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearBasket}
                  className="h-11 rounded-lg border border-line bg-surface px-3.5 text-xs font-medium text-muted hover:text-ink"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                disabled={items.length === 0}
                onClick={submitBasketForQuote}
                className="h-11 flex-1 rounded-lg bg-forest px-5 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover disabled:opacity-45"
              >
                Request quotation for {items.length} item{items.length === 1 ? "" : "s"}
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
