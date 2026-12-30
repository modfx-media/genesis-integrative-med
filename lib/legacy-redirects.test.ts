import assert from "node:assert/strict";
import test from "node:test";

import {
  buildLegacyRedirects,
  LEGACY_ONE_OFF_REDIRECTS,
  LEGACY_POST_SLUGS,
  redirectSourcePaths,
  RETIRED_ROUTE_REDIRECTS,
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
    (LEGACY_POST_SLUGS.length +
      LEGACY_ONE_OFF_REDIRECTS.length +
      RETIRED_ROUTE_REDIRECTS.length) *
      2,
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

test("batch A: the 11 remaining root slugs map 1:1 to their /blog/ posts", () => {
  const batchA = [
    "arthritis-pain-without-relying-surgery",
    "avoid-knee-surgery-in-geneva-with-regenerative-options",
    "cold-laser-therapy-for-knee-pain-in-geneva",
    "cold-laser-therapy-for-arthritis-pain",
    "everyday-habits-knee-pain-worse",
    "living-with-neuropathy-when-seek-treatment",
    "non-surgical-back-pain-treatment-therapies",
    "say-goodbye-to-chronic-pain-how-cold-laser-therapy-in-geneva-can-transform-your-life",
    "shockwave-and-cold-laser-heel-pain",
    "turning-to-shockwave-therapy-for-tendonitis",
    "when-shoulder-pain-demands-specialist",
  ];
  const all = new Set<string>(LEGACY_POST_SLUGS);
  assert.equal(LEGACY_POST_SLUGS.length, 40);
  for (const slug of batchA) assert.ok(all.has(slug), slug);
});

test("batch A: retired service routes 301 in one hop to live pages", () => {
  const redirects = buildLegacyRedirects();
  const expect: Record<string, string> = {
    "/services/iv-nutrition-therapy/": "/services/",
    "/services/iv-nutrition-therapy": "/services/",
    "/services/sciatica/": "/conditions-treated/sciatica/",
    "/services/sciatica": "/conditions-treated/sciatica/",
    "/blog/laser-lipo-effectiveness-for-stubborn-midlife-belly-fat/":
      "/services/peptide-weight-loss/",
    "/laser-lipo-effectiveness-for-stubborn-midlife-belly-fat/":
      "/services/peptide-weight-loss/",
    "/laser-lipo-effectiveness-for-stubborn-midlife-belly-fat":
      "/services/peptide-weight-loss/",
    "/blog/lipo-laser-work-stubborn-areas/": "/services/peptide-weight-loss/",
    "/blog/lipo-laser-work-stubborn-areas": "/services/peptide-weight-loss/",
    "/lipo-laser-work-stubborn-areas/": "/services/peptide-weight-loss/",
    "/lipo-laser-work-stubborn-areas": "/services/peptide-weight-loss/",
    "/blog/need-to-know-about-laser-lipo/": "/services/peptide-weight-loss/",
    "/need-to-know-about-laser-lipo/": "/services/peptide-weight-loss/",
    "/blog/eliminate-unwanted-fat-with-invisa-red-laser-treatments/":
      "/services/peptide-weight-loss/",
    "/eliminate-unwanted-fat-with-invisa-red-laser-treatments/":
      "/services/peptide-weight-loss/",
  };
  for (const [source, destination] of Object.entries(expect)) {
    const hit = redirects.find((item) => item.source === source);
    assert.ok(hit, source);
    assert.equal(hit.destination, destination);
    assert.equal(hit.statusCode, 301);
  }
});

test("redirect sources are slashed and cover the retired routes (kept out of the sitemap)", () => {
  const sources = redirectSourcePaths();
  assert.ok(sources.has("/services/sciatica/"));
  assert.ok(sources.has("/services/iv-nutrition-therapy/"));
  assert.ok(sources.has("/best-peptides-weight-loss/"));
  for (const source of sources) assert.ok(source.endsWith("/"));
  // Live destinations must never be treated as redirect sources.
  assert.equal(sources.has("/conditions-treated/sciatica/"), false);
  assert.equal(sources.has("/services/"), false);
});

test("Dec 23: the two remaining legacy root 404s map 1:1 to their /blog/ posts", () => {
  const redirects = buildLegacyRedirects();
  for (const slug of [
    "summer-sports-injuries-hip-pain-doctor",
    "knee-joint-pain-treatment-options",
  ]) {
    assert.ok((LEGACY_POST_SLUGS as readonly string[]).includes(slug), slug);
    for (const source of [`/${slug}/`, `/${slug}`]) {
      const hit = redirects.find((item) => item.source === source);
      assert.ok(hit, source);
      assert.equal(hit.destination, `/blog/${slug}/`);
      assert.equal(hit.statusCode, 301);
    }
  }
  assert.equal(LEGACY_POST_SLUGS.length, 40);
});

test("Dec 30: remaining root 404s map to the live equivalent page", () => {
  const redirects = buildLegacyRedirects();
  const expect: Record<string, string> = {
    "/choosing-the-right-chiropractor-in-geneva-illinois/":
      "/blog/choosing-the-right-chiropractor-in-geneva-illinois/",
    "/choosing-the-right-chiropractor-in-geneva-illinois":
      "/blog/choosing-the-right-chiropractor-in-geneva-illinois/",
    "/best-peptides-for-weight-loss/": "/blog/best-peptides-weight-loss/",
    "/best-peptides-for-weight-loss": "/blog/best-peptides-weight-loss/",
    "/best-peptide-for-weight-loss/": "/blog/best-peptides-weight-loss/",
    "/best-peptide-for-weight-loss": "/blog/best-peptides-weight-loss/",
    "/suffering-from-chronic-headaches-chiropractic-care-can-help/":
      "/blog/suffering-from-chronic-headaches-chiropractic-care-can-help/",
    "/suffering-from-chronic-headaches-chiropractic-care-can-help":
      "/blog/suffering-from-chronic-headaches-chiropractic-care-can-help/",
    "/get-to-the-root-cause-of-headaches/":
      "/blog/get-to-the-root-cause-of-headaches/",
    "/get-to-the-root-cause-of-headaches":
      "/blog/get-to-the-root-cause-of-headaches/",
    "/how-prp-is-revolutionizing-arthritis-treatment/":
      "/blog/how-prp-is-revolutionizing-arthritis-treatment/",
    "/how-prp-is-revolutionizing-arthritis-treatment":
      "/blog/how-prp-is-revolutionizing-arthritis-treatment/",
    "/services/active-rehab/": "/services/active-rehab-geneva/",
    "/services/active-rehab": "/services/active-rehab-geneva/",
    "/services/allergies/": "/conditions-treated/allergies/",
    "/services/allergies": "/conditions-treated/allergies/",
    "/services/allergy-testing/": "/services/allergy-testing-geneva/",
    "/services/allergy-testing": "/services/allergy-testing-geneva/",
    "/services/back-pain/": "/conditions-treated/back-pain/",
    "/services/back-pain": "/conditions-treated/back-pain/",
    "/services/back-pain-2/": "/conditions-treated/back-pain/",
    "/services/back-pain-2": "/conditions-treated/back-pain/",
    "/services/bursitis/": "/conditions-treated/bursitis/",
    "/services/bursitis": "/conditions-treated/bursitis/",
    "/services/foot-pain/": "/conditions-treated/foot-pain/",
    "/services/foot-pain": "/conditions-treated/foot-pain/",
    "/services/headaches/": "/conditions-treated/headaches/",
    "/services/headaches": "/conditions-treated/headaches/",
    "/services/herniated-disc/": "/conditions-treated/herniated-disc/",
    "/services/herniated-disc": "/conditions-treated/herniated-disc/",
    "/services/neck-pain/": "/conditions-treated/neck-pain/",
    "/services/neck-pain": "/conditions-treated/neck-pain/",
    "/services/shoulder-pain/": "/conditions-treated/shoulder-pain/",
    "/services/shoulder-pain": "/conditions-treated/shoulder-pain/",
    "/services/tendonitis/": "/conditions-treated/tendonitis/",
    "/services/tendonitis": "/conditions-treated/tendonitis/",
    "/services/knee-pain/": "/conditions-treated/joint-pain/",
    "/services/knee-pain": "/conditions-treated/joint-pain/",
    "/services/neuropathy/": "/services/peripheral-neuropathy-treatment/",
    "/services/neuropathy": "/services/peripheral-neuropathy-treatment/",
    "/services/prp/": "/services/prp-injections-geneva/",
    "/services/prp": "/services/prp-injections-geneva/",
  };
  for (const [source, destination] of Object.entries(expect)) {
    const hit = redirects.find((item) => item.source === source);
    assert.ok(hit, source);
    assert.equal(hit.destination, destination);
    assert.equal(hit.statusCode, 301);
  }

  // Existing peptides redirect and unmatched URLs stay unchanged.
  const peptides = redirects.find(
    (item) => item.source === "/best-peptides-weight-loss/",
  );
  assert.ok(peptides);
  assert.equal(peptides.destination, "/blog/best-peptides-weight-loss/");

  const sources = new Set(redirects.map((item) => item.source));
  for (const leftAlone of [
    "/thank-you/",
    "/thank-you",
    "/services/trigger-point-injections/",
    "/services/trigger-point-injections",
    "/blog/suffering-from-chronic-headaches-chiropractic-care-can-help/",
    "/blog/get-to-the-root-cause-of-headaches/",
    "/blog/how-prp-is-revolutionizing-arthritis-treatment/",
    "/blog/choosing-the-right-chiropractor-in-geneva-illinois/",
    "/blog/best-peptides-weight-loss/",
  ]) {
    assert.equal(sources.has(leftAlone), false, leftAlone);
  }
});

test("Dec 30: sitemap skip list covers new sources and never destinations", () => {
  const sources = redirectSourcePaths();
  for (const source of [
    "/choosing-the-right-chiropractor-in-geneva-illinois/",
    "/best-peptides-for-weight-loss/",
    "/best-peptide-for-weight-loss/",
    "/suffering-from-chronic-headaches-chiropractic-care-can-help/",
    "/get-to-the-root-cause-of-headaches/",
    "/how-prp-is-revolutionizing-arthritis-treatment/",
    "/services/active-rehab/",
    "/services/allergies/",
    "/services/allergy-testing/",
    "/services/back-pain/",
    "/services/back-pain-2/",
    "/services/bursitis/",
    "/services/foot-pain/",
    "/services/headaches/",
    "/services/herniated-disc/",
    "/services/knee-pain/",
    "/services/neck-pain/",
    "/services/neuropathy/",
    "/services/prp/",
    "/services/shoulder-pain/",
    "/services/tendonitis/",
  ]) {
    assert.ok(sources.has(source), source);
  }
  for (const destination of [
    "/blog/choosing-the-right-chiropractor-in-geneva-illinois/",
    "/blog/best-peptides-weight-loss/",
    "/blog/suffering-from-chronic-headaches-chiropractic-care-can-help/",
    "/blog/get-to-the-root-cause-of-headaches/",
    "/blog/how-prp-is-revolutionizing-arthritis-treatment/",
    "/services/active-rehab-geneva/",
    "/conditions-treated/allergies/",
    "/services/allergy-testing-geneva/",
    "/conditions-treated/back-pain/",
    "/conditions-treated/bursitis/",
    "/conditions-treated/foot-pain/",
    "/conditions-treated/headaches/",
    "/conditions-treated/herniated-disc/",
    "/conditions-treated/joint-pain/",
    "/conditions-treated/neck-pain/",
    "/services/peripheral-neuropathy-treatment/",
    "/services/prp-injections-geneva/",
    "/conditions-treated/shoulder-pain/",
    "/conditions-treated/tendonitis/",
  ]) {
    assert.equal(sources.has(destination), false, destination);
  }
  assert.equal(sources.has("/services/trigger-point-injections/"), false);
  assert.equal(sources.has("/thank-you/"), false);
});
