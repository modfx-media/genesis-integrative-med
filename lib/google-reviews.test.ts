import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { fetchLiveGoogleReviews, getDisplayedGoogleReviews } from "./google-reviews";
import { googleReviewsMeta } from "./reviews";

describe("Google Places cache fallback", () => {
  it("throws when Places credentials are missing so the fallback count is not cached", async () => {
    const previousKey = process.env.GOOGLE_PLACES_API_KEY;
    const previousAlt = process.env.GOOGLE_API_KEY;
    delete process.env.GOOGLE_PLACES_API_KEY;
    delete process.env.GOOGLE_API_KEY;
    try {
      await assert.rejects(() => fetchLiveGoogleReviews(), /credentials are not configured/);
    } finally {
      if (previousKey === undefined) delete process.env.GOOGLE_PLACES_API_KEY;
      else process.env.GOOGLE_PLACES_API_KEY = previousKey;
      if (previousAlt === undefined) delete process.env.GOOGLE_API_KEY;
      else process.env.GOOGLE_API_KEY = previousAlt;
    }
  });

  it("throws on a non-OK Places response", async () => {
    const previousKey = process.env.GOOGLE_PLACES_API_KEY;
    const previousFetch = globalThis.fetch;
    process.env.GOOGLE_PLACES_API_KEY = "test-key";
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: { message: "quota" } }), {
        status: 503,
        statusText: "Unavailable",
      })) as typeof fetch;
    try {
      await assert.rejects(() => fetchLiveGoogleReviews(), /quota|Unavailable|Places/);
    } finally {
      globalThis.fetch = previousFetch;
      if (previousKey === undefined) delete process.env.GOOGLE_PLACES_API_KEY;
      else process.env.GOOGLE_PLACES_API_KEY = previousKey;
    }
  });

  it("serves the static fallback during next build when Places fails", async () => {
    const previousPhase = process.env.NEXT_PHASE;
    const previousKey = process.env.GOOGLE_PLACES_API_KEY;
    const previousAlt = process.env.GOOGLE_API_KEY;
    process.env.NEXT_PHASE = "phase-production-build";
    delete process.env.GOOGLE_PLACES_API_KEY;
    delete process.env.GOOGLE_API_KEY;
    try {
      const payload = await getDisplayedGoogleReviews();
      assert.equal(payload.meta.reviewCount, googleReviewsMeta.reviewCount);
      assert.ok(payload.reviews.length > 0);
    } finally {
      if (previousPhase === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previousPhase;
      if (previousKey === undefined) delete process.env.GOOGLE_PLACES_API_KEY;
      else process.env.GOOGLE_PLACES_API_KEY = previousKey;
      if (previousAlt === undefined) delete process.env.GOOGLE_API_KEY;
      else process.env.GOOGLE_API_KEY = previousAlt;
    }
  });

  it("keeps the 3-day TTL, adds a 5s timeout, and calls connection() on fallback", () => {
    const src = readFileSync(new URL("./google-reviews.ts", import.meta.url), "utf8");
    assert.match(src, /REVIEWS_REVALIDATE_SECONDS = 60 \* 60 \* 24 \* 3/);
    assert.match(src, /AbortSignal\.timeout\(PLACES_TIMEOUT_MS\)/);
    assert.match(src, /PLACES_TIMEOUT_MS = 5000/);
    assert.match(src, /serveUncachedFallback\(fallbackPayload\(\)\)/);
    assert.equal(src.includes("return fallbackPayload()"), false);
  });
});
