"use client";

import { useTray, type InquiryTarget } from "@/components/providers/TrayProvider";

export function TriggerInquiryButton({
  kind,
  subjectTitle,
  collectionId,
  askingPriceMyr,
  label,
  variant = "primary",
}: {
  kind: InquiryTarget["kind"];
  subjectTitle: string;
  collectionId?: string;
  askingPriceMyr?: number | null;
  label: string;
  variant?: "primary" | "secondary";
}) {
  const { openInquiry } = useTray();

  return (
    <button
      type="button"
      onClick={() =>
        openInquiry({
          kind,
          collectionId: collectionId ?? null,
          subjectTitle,
          askingPriceMyr: askingPriceMyr ?? null,
        })
      }
      className={
        variant === "primary"
          ? "inline-flex h-11 items-center justify-center rounded-lg bg-forest px-5 text-xs font-semibold text-ivory transition-colors hover:bg-forest-hover"
          : "inline-flex h-11 items-center justify-center rounded-lg border border-forest/30 bg-surface px-5 text-xs font-semibold text-forest transition-colors hover:border-forest"
      }
    >
      {label}
    </button>
  );
}
