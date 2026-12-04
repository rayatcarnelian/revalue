import { NextResponse } from "next/server";
import { getAppSurface } from "@/lib/platform";
import { clearFounderSessionCookie } from "@/server/auth/founder-session";

export async function POST() {
  if (getAppSurface() === "revalue") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await clearFounderSessionCookie();
  return NextResponse.json({ ok: true });
}
