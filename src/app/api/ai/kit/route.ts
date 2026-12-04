import { NextResponse } from "next/server";
import { z } from "zod";
import { sanitizeText } from "@/domain/validation";
import { generateSpaceToKitPlan } from "@/domain/ai-engine/space-kit-engine";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";
import { getAiGatewayStatus } from "@/server/ai/provider-gateway";

const KitRequestSchema = z.object({
  prompt: z.string().transform(sanitizeText).refine((v) => v.length >= 6, {
    message: "Describe your business space, equipment needs or budget (at least 6 characters).",
  }),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = KitRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid space brief." },
        { status: 400 },
      );
    }

    const [readyLots, references] = await Promise.all([
      marketplaceRepo.listPublishedListings(),
      marketplaceRepo.listReferenceCatalog(),
    ]);

    const plan = generateSpaceToKitPlan(parsed.data.prompt, readyLots, references);
    const gateway = getAiGatewayStatus();
    return NextResponse.json({ ok: true, plan, gateway });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed request." }, { status: 400 });
  }
}
