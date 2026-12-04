import { NextResponse } from "next/server";
import { InquiryInputSchema } from "@/domain/validation";
import { marketplaceRepo } from "@/server/repositories/local-demo-repository";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = InquiryInputSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid inquiry input.";
      return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
    }
    const inquiry = await marketplaceRepo.createInquiry(parsed.data);
    return NextResponse.json({
      ok: true,
      inquiry: {
        id: inquiry.id,
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Malformed request payload." },
      { status: 400 },
    );
  }
}
