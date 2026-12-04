import { NextResponse } from "next/server";
import { repository } from "@/server/repositories/local-demo-repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await repository.getWorkspaceSnapshot();
  return NextResponse.json({ ok: true, snapshot });
}
