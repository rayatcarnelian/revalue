import { NextResponse } from "next/server";
import { getAppSurface } from "@/lib/platform";
import { getFounderSession } from "@/server/auth/founder-session";
import { repository } from "@/server/repositories/local-demo-repository";

export const dynamic = "force-dynamic";

export async function GET() {
  if (getAppSurface() === "revalue") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const session = await getFounderSession();
  if (!session) {
    return NextResponse.json({ error: "Founder authentication required." }, { status: 401 });
  }

  const snapshot = await repository.getWorkspaceSnapshot();
  return NextResponse.json({ ok: true, snapshot, founder: session });
}
