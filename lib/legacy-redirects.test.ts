import assert from "node:assert/strict";
import test from "node:test";

import {
  buildLegacyRedirects,
  LEGACY_ONE_OFF_REDIRECTS,
  LEGACY_POST_SLUGS,
} from "./legacy-redirects";

test("legacy post slugs are unique and non-empty", () => {
  assert.equal(new Set(LEGACY_POST_SLUGS).size, LEGACY_POST_SLUGS.length);
  for (const slug of LEGACY_POST_SLUGS) {
    assert.ok(slug.length > 0);
    assert.equal(slug.includes("/"), false);
    assert.equal(slug.endsWith("/"), false);
  }
});

test("one-off slugs are unique, not already in the post list, and have slashed destinations", () => {
  const posts = new Set<string>(LEGACY_POST_SLUGS);
  const seen = new Set<string>();
  for (const entry of LEGACY_ONE_OFF_REDIRECTS) {
    assert.equal(posts.has(entry.sourceSlug), false);
    assert.equal(seen.has(entry.sourceSlug), false);
    seen.add(entry.sourceSlug);
    assert.ok(entry.destination.startsWith("/"));
    assert.ok(entry.destination.endsWith("/"));
    assert.notEqual(entry.destination, `/${entry.sourceSlug}/`);
  }
});

test("IV nutrition legacy URL maps to the live services index, not a missing page", () => {
  const entry = LEGACY_ONE_OFF_REDIRECTS.find(
    (item) =>
      item.sourceSlug ===
      "improve-your-overall-wellness-with-iv-nutrition-therapy",
  );
  assert.ok(entry);
  assert.equal(entry.destination, "/services/");
});

test("buildLegacyRedirects emits single-hop 301s with no chains or loops", () => {
  const redirects = buildLegacyRedirects();
  const sources = redirects.map((item) => item.source);
  const destinations = new Set(redirects.map((item) => item.destination));

  assert.equal(new Set(sources).size, sources.length);
  assert.equal(
    redirects.length,
    (LEGACY_POST_SLUGS.length + LEGACY_ONE_OFF_REDIRECTS.length) * 2,
  );

  for (const item of redirects) {
    assert.equal(item.statusCode, 301);
    assert.ok(item.destination.startsWith("/"));
    assert.ok(item.destination.endsWith("/"));
    assert.notEqual(item.source, item.destination);
    // A destination must not itself be a redirect source (no chains).
    assert.equal(sources.includes(item.destination), false);
    // A source must not also be a destination (no loops).
    assert.equal(destinations.has(item.source), false);
  }

  for (const slug of LEGACY_POST_SLUGS) {
    const dest = `/blog/${slug}/`;
    const slash = redirects.find((item) => item.source === `/${slug}/`);
    const bare = redirects.find((item) => item.source === `/${slug}`);
    assert.ok(slash && bare);
    assert.equal(slash.destination, dest);
    assert.equal(bare.destination, dest);
  }
});
