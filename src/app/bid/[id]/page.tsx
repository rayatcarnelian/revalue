import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { repository } from "@/server/repositories/local-demo-repository";
import { REGION_LABEL, SECTOR_BY_ID } from "@/domain/vocabulary";
import { formatDate } from "@/domain/format";
import { DealerBidFormClient } from "@/components/bid/DealerBidFormClient";

export const metadata: Metadata = {
  title: "Blind Dealer Bid Room",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function BidRoomPortalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const room = await repository.getBidRoomById(id);
  if (!room) notFound();

  return (
    <div className="rv-container max-w-3xl py-10 lg:py-14">
      <div className="rounded-xl border border-forest/20 bg-forest p-6 text-ivory">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-sage">
            <Lock className="h-3.5 w-3.5" /> BLIND DEALER BID ROOM · {room.id}
          </span>
          <span className="rounded border border-ivory/25 bg-ivory/10 px-2 py-0.5 text-[11px] uppercase">
            {room.status}
          </span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-medium">{room.title}</h1>
        <p className="mt-2 text-xs leading-relaxed text-ivory/80">{room.anonymizedSpec}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-ivory/15 pt-4 text-xs sm:grid-cols-4">
          <div>
            <dt className="text-ivory/60">Sector</dt>
            <dd className="mt-0.5 font-medium">{SECTOR_BY_ID[room.sector].shortLabel}</dd>
          </div>
          <div>
            <dt className="text-ivory/60">Target Region</dt>
            <dd className="mt-0.5 font-medium">{REGION_LABEL[room.targetRegion].split(" (")[0]}</dd>
          </div>
          <div>
            <dt className="text-ivory/60">Target Qty</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{room.targetQuantity} unit(s)</dd>
          </div>
          <div>
            <dt className="text-ivory/60">Opened</dt>
            <dd className="mt-0.5 font-medium">{formatDate(room.createdAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6">
        <DealerBidFormClient bidRoomId={room.id} isOpen={room.status === "open"} />
      </div>

      <p className="mt-4 text-center text-[11px] text-muted">
        Anti-circumvention protection: Buyer company name, contact number and competing dealer
        prices are never exposed on this link.
      </p>
    </div>
  );
}
