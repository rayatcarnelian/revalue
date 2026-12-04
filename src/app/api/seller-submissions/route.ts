import { NextResponse } from "next/server";
import { SellerSubmissionSchema } from "@/domain/validation";
import { repository } from "@/server/repositories/local-demo-repository";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = SellerSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0]?.message ?? "Please complete all required fields.";
      return NextResponse.json({ ok: false, error: first }, { status: 400 });
    }
    const result = await repository.createSellerSubmission(parsed.data);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed submission payload." }, { status: 400 });
  }
}
