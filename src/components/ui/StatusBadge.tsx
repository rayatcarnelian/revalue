import type {
  AvailabilityStatus,
  InspectionStatus,
  ReportedCondition,
} from "@/domain/types";
import { AVAILABILITY, CONDITIONS, INSPECTION } from "@/domain/vocabulary";
import { cn } from "@/lib/cn";

export function ConditionBadge({
  condition,
  showPrefix = true,
  className,
}: {
  condition: ReportedCondition;
  showPrefix?: boolean;
  className?: string;
}) {
  const meta = CONDITIONS[condition];
  const tone =
    condition === "excellent" || condition === "good"
      ? "border-line-strong bg-ivory text-ink"
      : condition === "fair"
        ? "border-amber-800/20 bg-status-pending-bg text-status-pending-fg"
        : "border-red-900/20 bg-status-caution-bg text-status-caution-fg";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
        tone,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" aria-hidden="true" />
      {showPrefix ? `Seller reported: ${meta.label}` : meta.label}
    </span>
  );
}

export function AvailabilityBadge({
  status,
  className,
}: {
  status: AvailabilityStatus;
  className?: string;
}) {
  const meta = AVAILABILITY[status];
  const isConfirmedReport = status === "reported-available";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
        isConfirmedReport
          ? "border-emerald-900/15 bg-status-verified-bg text-status-verified-fg"
          : "border-amber-800/20 bg-status-pending-bg text-status-pending-fg",
        className,
      )}
    >
      {meta.label}
    </span>
  );
}

export function InspectionBadge({
  status,
  className,
}: {
  status: InspectionStatus;
  className?: string;
}) {
  const label = INSPECTION[status];
  const inspected = status === "independently-inspected";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
        inspected
          ? "border-emerald-900/20 bg-status-verified-bg text-status-verified-fg"
          : "border-line bg-surface text-muted",
        className,
      )}
    >
      {label}
    </span>
  );
}
