import { NextResponse } from "next/server";
import { z } from "zod";
import { sanitizeText } from "@/domain/validation";
import { repository } from "@/server/repositories/local-demo-repository";

const DealerBidSchema = z.object({
  dealerName: z.string().transform(sanitizeText).refine((v) => v.length >= 2, "Enter dealer / company name."),
  dealerArea: z.string().transform(sanitizeText).refine((v) => v.length >= 2, "Enter warehouse / showroom location."),
  wholesalePriceMyr: z.number().min(20, "Enter a wholesale bid of at least RM 20.").max(10_000_000),
  turnaroundDays: z.number().int().min(1).max(60),
  includesTransport: z.boolean(),
  conditionClaim: z.enum(["excellent", "good", "fair", "needs-attention"]),
  notes: z.string().max(800).transform(sanitizeText).default(""),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const raw: unknown = await request.json();
    const parsed = DealerBidSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid dealer bid." },
        { status: 400 },
      );
    }

    const bid = await repository.submitDealerBid({
      bidRoomId: id,
      ...parsed.data,
    });
    if (!bid) {
      return NextResponse.json(
        { ok: false, error: "Bid Room not found or no longer accepting bids." },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, bid });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed bid payload." }, { status: 400 });
  }
}
