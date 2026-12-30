import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { DRAFT_BYPASS_COOKIE, DRAFT_OFF, DRAFT_PARAM } from "./lib/cms/draft";

/**
 * Editors with Draft Mode on are sent to the dynamic /next/draft route, so the
 * public, cacheable page never reads draft state. `?cms_draft=off` opts out.
 */
function wantsDraft(request: NextRequest): boolean {
  return (
    request.cookies.has(DRAFT_BYPASS_COOKIE) &&
    request.nextUrl.searchParams.get(DRAFT_PARAM) !== DRAFT_OFF
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/next") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }
  if (pathname !== "/" && !pathname.endsWith("/")) {
    // Build the target from the raw request URL, not request.nextUrl. With
    // trailingSlash: true, NextURL strips the trailing slash again when it is
    // serialised, so cloning nextUrl produced a 308 back to the same
    // slash-less URL (a self-redirect loop on /contact, /services, etc.).
    const url = new URL(request.url);
    url.pathname = `${pathname}/`;
    return NextResponse.redirect(url, 308);
  }
  if (wantsDraft(request)) {
    const url = new URL(request.url);
    url.pathname = `/next/draft${pathname}`;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|media/).*)"],
};
