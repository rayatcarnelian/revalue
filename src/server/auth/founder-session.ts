import "server-only";

import crypto from "crypto";
import { cookies } from "next/headers";

export interface FounderAccount {
  id: string;
  email: string;
  name: "Founder A" | "Founder B" | string;
  role: string;
  password: string;
}

export interface FounderSession {
  id: string;
  email: string;
  name: string;
  role: string;
  exp: number;
}

export const FOUNDER_SESSION_COOKIE = "ys_founder_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

const LOCAL_DEMO_FOUNDERS: FounderAccount[] = [
  {
    id: "F-01",
    email: "founder-a@revalue.my",
    name: "Founder A",
    role: "Managing Partner",
    password: process.env.YES_SALES_FOUNDER_A_PASSWORD || "ReValueFounderA!2026",
  },
  {
    id: "F-02",
    email: "founder-b@revalue.my",
    name: "Founder B",
    role: "Operations Partner",
    password: process.env.YES_SALES_FOUNDER_B_PASSWORD || "ReValueFounderB!2026",
  },
];

function getSessionSecret(): string {
  return (
    process.env.YES_SALES_SESSION_SECRET ||
    "revalue-yes-sales-local-dev-secret-change-before-production"
  );
}

export function isUsingDefaultDemoCredentials(): boolean {
  return (
    !process.env.YES_SALES_FOUNDERS_JSON &&
    !process.env.YES_SALES_FOUNDER_A_PASSWORD &&
    !process.env.YES_SALES_FOUNDER_B_PASSWORD
  );
}

function getConfiguredFounders(): FounderAccount[] {
  const rawJson = process.env.YES_SALES_FOUNDERS_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as FounderAccount[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // Fallback to local demo founders if env JSON is malformed.
    }
  }
  return LOCAL_DEMO_FOUNDERS;
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyFounderCredentials(
  email: string,
  password: string,
): Omit<FounderAccount, "password"> | null {
  const normalizedEmail = email.trim().toLowerCase();
  const founders = getConfiguredFounders();
  const match = founders.find((f) => f.email.trim().toLowerCase() === normalizedEmail);
  if (!match) return null;
  if (!safeStringEqual(password, match.password)) return null;
  return {
    id: match.id,
    email: match.email,
    name: match.name,
    role: match.role,
  };
}

export function createSessionToken(founder: Omit<FounderAccount, "password">): string {
  const payload: FounderSession = {
    id: founder.id,
    email: founder.email,
    name: founder.name,
    role: founder.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): FounderSession | null {
  if (!token || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  if (!safeStringEqual(providedSig, expectedSig)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as FounderSession;
    if (!payload.id || !payload.email || !payload.name || typeof payload.exp !== "number") {
      return null;
    }
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getFounderSession(): Promise<FounderSession | null> {
  const store = await cookies();
  const token = store.get(FOUNDER_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function setFounderSessionCookie(
  founder: Omit<FounderAccount, "password">,
): Promise<void> {
  const token = createSessionToken(founder);
  const store = await cookies();
  store.set(FOUNDER_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearFounderSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(FOUNDER_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
