"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, X } from "lucide-react";
import { useTray } from "@/components/providers/TrayProvider";

export function CompareTrayBar() {
  const pathname = usePathname();
  const { hydrated, compareIds, toggleCompare, clearCompare } = useTray();

  if (
    !hydrated ||
    compareIds.length === 0 ||
    pathname === "/compare" ||
    pathname?.startsWith("/yes-sales")
  ) {
    return null;
  }

  return (
    <aside
      aria-label="Equipment comparison tray"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-forest/25 bg-forest text-ivory shadow-2xl"
    >
      <div className="rv-container flex flex-wrap items-center justify-between gap-3 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sage">
            <Scale className="h-4 w-4" aria-hidden="true" />
            Compare ({compareIds.length}/3)
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {compareIds.map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-md border border-ivory/20 bg-ivory/10 px-2.5 py-1 font-mono text-xs text-ivory"
              >
                {id}
                <button
                  type="button"
                  onClick={() => toggleCompare(id)}
                  aria-label={`Remove ${id} from comparison`}
                  className="text-ivory/70 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-md px-2.5 py-1.5 text-xs font-medium text-ivory/75 hover:text-white"
          >
            Clear
          </button>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 rounded-lg bg-ivory px-3.5 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-sage"
          >
            Compare side-by-side →
          </Link>
        </div>
      </div>
    </aside>
  );
}
