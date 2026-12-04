/**
 * Platform Surface Configuration
 *
 * ReValue (public customer marketplace) and Yes Sales (private commercial OS)
 * run as TWO completely separate servers/deployments sharing one database layer:
 *
 *  - APP_SURFACE="revalue"    -> Public marketplace (default port 3000).
 *                                Blocks /yes-sales and /api/yes-sales/* with 404.
 *  - APP_SURFACE="yes-sales"  -> Private Founder OS (default port 3001).
 *                                Serves authenticated Yes Sales at / and /yes-sales.
 */

export type AppSurface = "revalue" | "yes-sales";

export function getAppSurface(): AppSurface {
  const raw = (process.env.APP_SURFACE ?? "revalue").trim().toLowerCase();
  if (raw === "yes-sales" || raw === "yessales" || raw === "ops") {
    return "yes-sales";
  }
  return "revalue";
}

export function getPublicReValueOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_REVALUE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}
