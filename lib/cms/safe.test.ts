import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { serveUncachedFallback } from "./fallback";
import { withCMS } from "./safe";

describe("CMS fallback caching", () => {
  it("returns the designed fallback during next build without requiring a request", async () => {
    const previous = process.env.NEXT_PHASE;
    process.env.NEXT_PHASE = "phase-production-build";
    try {
      const value = await withCMS(async () => {
        throw new Error("database unreachable");
      }, "designed-fallback", "test read");
      assert.equal(value, "designed-fallback");
    } finally {
      if (previous === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previous;
    }
  });

  it("does not return a runtime fallback unless connection() has opted out of the cache", async () => {
    const previous = process.env.NEXT_PHASE;
    delete process.env.NEXT_PHASE;
    try {
      await assert.rejects(
        () =>
          withCMS(async () => {
            throw new Error("database unreachable");
          }, "designed-fallback", "test read"),
      );
    } finally {
      if (previous === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previous;
    }
  });

  it("serveUncachedFallback returns immediately during next build", async () => {
    const previous = process.env.NEXT_PHASE;
    process.env.NEXT_PHASE = "phase-production-build";
    try {
      assert.equal(await serveUncachedFallback("ok"), "ok");
    } finally {
      if (previous === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previous;
    }
  });

  it("cached CMS reads throw and the fallback path calls connection()", () => {
    const cacheSrc = readFileSync(new URL("./cache.ts", import.meta.url), "utf8");
    const safeSrc = readFileSync(new URL("./safe.ts", import.meta.url), "utf8");
    const fallbackSrc = readFileSync(new URL("./fallback.ts", import.meta.url), "utf8");
    const sitemapSrc = readFileSync(new URL("../../app/sitemap.ts", import.meta.url), "utf8");
    const listingSrc = readFileSync(new URL("../../app/lib/ranked/to-site.ts", import.meta.url), "utf8");
    const postsSrc = readFileSync(new URL("./blog-posts.ts", import.meta.url), "utf8");
    const queriesSrc = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");

    assert.match(cacheSrc, /Errors propagate and are not cached/);
    assert.match(safeSrc, /serveUncachedFallback\(fallback\)/);
    assert.match(fallbackSrc, /await connection\(\)/);
    assert.match(sitemapSrc, /queryPublishedPagesForSitemap\(\)/);
    assert.equal(sitemapSrc.includes("withCMS"), false);
    assert.equal(queriesSrc.includes('[], "published pages for sitemap"'), false);
    assert.equal(listingSrc.includes("listPublishedCmsCards().catch"), false);
    assert.match(postsSrc, /return await readPublishedCmsPostBySlug\(slug\)/);
    assert.equal(postsSrc.includes('null, `blog post ${slug}`'), false);
  });
});
