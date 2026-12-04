import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAppSurface, getPublicReValueOrigin } from "@/lib/platform";

const PUBLIC_STOREFRONT_PREFIXES = [
  "/marketplace",
  "/kit-builder",
  "/market-index",
  "/clearances",
  "/sell",
  "/source",
  "/dealers",
  "/compare",
  "/saved",
  "/bid",
];

/**
 * Next.js 16 Proxy — Strict Platform Surface Isolation:
 *
 *  - APP_SURFACE="revalue"   (Public Storefront, :3000):
 *      Blocks /yes-sales and /api/yes-sales/* completely with 404.
 *
 *  - APP_SURFACE="yes-sales" (Private Commercial OS, :3001):
 *      Rewrites "/" directly to "/yes-sales" and redirects any public storefront path
 *      to the public ReValue origin (NEXT_PUBLIC_REVALUE_URL).
 */
export function proxy(request: NextRequest) {
  const surface = getAppSurface();
  const { pathname, search } = request.nextUrl;

  if (surface === "revalue") {
    if (pathname.startsWith("/api/yes-sales")) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (pathname === "/yes-sales" || pathname.startsWith("/yes-sales/")) {
      return NextResponse.rewrite(new URL("/not-found", request.url), { status: 404 });
    }
    return NextResponse.next();
  }

  // APP_SURFACE === "yes-sales"
  if (pathname === "/") {
    return NextResponse.rewrite(new URL("/yes-sales", request.url));
  }

  if (
    PUBLIC_STOREFRONT_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  ) {
    const publicOrigin = getPublicReValueOrigin();
    return NextResponse.redirect(`${publicOrigin}${pathname}${search}`);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png|images/).*)",
  ],
};
