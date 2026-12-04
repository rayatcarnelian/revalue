import { NextResponse } from "next/server";
import { SourcingRequestInputSchema } from "@/domain/validation";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = SourcingRequestInputSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid sourcing request.";
      return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
    }
    const result = await marketplaceRepo.createSourcingRequest(parsed.data);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Malformed request payload." },
      { status: 400 },
    );
  }
}
