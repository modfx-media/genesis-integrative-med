import { connection } from "next/server";

/** True while `next build` is prerendering. Runtime ISR never sets this. */
export function isNextProductionBuild(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

/**
 * Serve a designed fallback without writing it into the ISR / data cache.
 *
 * `connection()` makes this render request-time only, so Next does not store
 * the fallback HTML. During background ISR regeneration that dynamic bailout
 * fails the regeneration and the last good cached page stays in place.
 *
 * During `next build`, return the fallback directly so a build with an
 * unreachable database still succeeds. Those prerendered fallbacks keep the
 * route's normal `revalidate` (hourly). The next successful regeneration
 * replaces them; on-demand CMS revalidation still runs on writes.
 */
export async function serveUncachedFallback<T>(fallback: T): Promise<T> {
  if (!isNextProductionBuild()) {
    await connection();
  }
  return fallback;
}
