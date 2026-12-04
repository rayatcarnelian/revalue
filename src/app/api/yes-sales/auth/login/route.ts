import { NextResponse } from "next/server";
import { z } from "zod";
import { getAppSurface } from "@/lib/platform";
import {
  setFounderSessionCookie,
  verifyFounderCredentials,
} from "@/server/auth/founder-session";

const LoginSchema = z.object({
  email: z.string().trim().email("Enter a valid founder email address."),
  password: z.string().min(6, "Enter your founder access password."),
});

export async function POST(request: Request) {
  if (getAppSurface() === "revalue") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid login details." },
      { status: 400 },
    );
  }

  const founder = verifyFounderCredentials(parsed.data.email, parsed.data.password);
  if (!founder) {
    return NextResponse.json(
      { error: "Invalid founder email or password." },
      { status: 401 },
    );
  }

  await setFounderSessionCookie(founder);
  return NextResponse.json({ ok: true, founder });
}
