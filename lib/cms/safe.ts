import { unstable_rethrow } from "next/navigation";

import { serveUncachedFallback } from "./fallback";

/**
 * Run a CMS read. Cached helpers must throw on failure; this wrapper is the
 * caller that may serve a designed fallback so the site stays up.
 *
 * The fallback is never stored in the ISR cache: at runtime we `connection()`
 * first, which keeps the last good page during regeneration. Build-time
 * prerender still receives the fallback so `next build` can finish without a
 * database.
 */
export async function withCMS<T>(
  fn: () => Promise<T>,
  fallback: T,
  context?: string,
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    unstable_rethrow(error);
    console.error(
      context ? `[cms] fetch failed (${context})` : "[cms] fetch failed",
      error,
    );
    return serveUncachedFallback(fallback);
  }
}
