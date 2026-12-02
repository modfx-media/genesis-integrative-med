import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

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
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|media/).*)"],
};
