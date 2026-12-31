/**
 * Legacy WordPress post URLs that ranked before the Payload migration.
 *
 * Posts that were migrated live at /blog/<slug>/ with the same slug. Each
 * source is listed both with and without a trailing slash, and both map in
 * one hop to the slashed destination with a 301. That matches the trailing
 * slash the rest of the site uses, so middleware never has to 308 first
 * (which would chain) and we avoid the WebKit self-redirect loop that
 * cloning NextURL caused on slash-less paths.
 *
 * One post was not migrated; it is listed separately and points at the
 * closest live page, also in a single hop.
 */

export const LEGACY_POST_SLUGS = [
  "best-peptides-weight-loss",
  "healing-strategies-elbow-tendonitis",
  "lipotropic-injections-genesis",
  "best-chiropractor-near-me",
  "stretching-and-exercise-in-treating-plantar-fasciitis",
  "finish-off-your-weight-loss-journey-with-lipo-mino-injections",
  "when-to-go-to-the-hospital-for-knee-pain",
  "new-advancements-in-peripheral-neuropathy-treatment",
  "causes-of-knee-pain",
  "how-to-lose-weight-without-starving",
  "genesis-and-bursitis",
  "peptides-for-weight-loss",
  "cold-laser-therapy-drug-free-treatment-for-joint-and-muscle-pain",
  "take-a-nonsurgical-approach-to-pain-with-regenerative-medicine",
  "telehealth-the-advantages-of-telemedicine",
  "prp-treatment-for-athletes",
  "why-is-rehabilitation-so-important-after-an-injury",
  "stop-living-with-heel-pain-heres-the-science-that-helps-you-walk-again",
  "diet-and-exercise-not-working",
  "genesis-weight-loss",
  "losing-weight-lowers-your-risk-of-these-common-conditions",
  "break-free-from-chronic-pain-how-noninvasive-pain-care-in-geneva-il-is-changing-lives",
  "do-i-have-plantar-fasciitis",
  // Batch A (Dec 2026): root slugs that still returned 404 on 7 Dec 2026
  // although the migrated post is live at /blog/<slug>/ (GSC impressions in
  // Aug-Sep 2026; verified with curl).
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
  // Dec 23 2026: root WordPress URLs that Google still reports as
  // "Not found (404)" (URL Inspection) although the migrated post is live
  // at /blog/<slug>/ and in the sitemap (verified with curl).
  "summer-sports-injuries-hip-pain-doctor",
  "knee-joint-pain-treatment-options",
  // Dec 30 2026: root WordPress URLs that still 404 although the migrated
  // post is live at /blog/<slug>/ (verified with curl).
  "choosing-the-right-chiropractor-in-geneva-illinois",
  "suffering-from-chronic-headaches-chiropractic-care-can-help",
  "get-to-the-root-cause-of-headaches",
  "how-prp-is-revolutionizing-arthritis-treatment",
] as const;

export const LEGACY_ONE_OFF_REDIRECTS = [
  {
    // WordPress post was not migrated; no /blog/<slug>/ exists.
    // Closest live page: the services index (IV nutrition is no longer a
    // published service route).
    sourceSlug: "improve-your-overall-wellness-with-iv-nutrition-therapy",
    destination: "/services/",
  },
  {
    // Older WordPress slug for the live post at /blog/best-peptides-weight-loss/.
    sourceSlug: "best-peptides-for-weight-loss",
    destination: "/blog/best-peptides-weight-loss/",
  },
  {
    sourceSlug: "best-peptide-for-weight-loss",
    destination: "/blog/best-peptides-weight-loss/",
  },
] as const;

/**
 * Retired site routes (not WordPress slugs). Each source path is given
 * without slashes; both the slashed and slash-less forms 301 in one hop.
 */
export const RETIRED_ROUTE_REDIRECTS = [
  {
    // Service page was removed in the Aug 2026 rebuild and now 404s (GSC:
    // 236 impressions Aug 11-Sep 7 2026). No IV service page exists on the
    // live site, so it follows the IV-nutrition blog post to the services
    // index, the same destination already used above.
    sourcePath: "services/iv-nutrition-therapy",
    destination: "/services/",
  },
  {
    // Duplicate of /conditions-treated/sciatica/ (same title, description
    // and H1). Google reports it "Crawled - currently not indexed".
    sourcePath: "services/sciatica",
    destination: "/conditions-treated/sciatica/",
  },
  {
    // The laser fat-reduction treatment is no longer offered. Old articles
    // and root URLs go to the medical weight loss program, which is still
    // available.
    sourcePath: "blog/laser-lipo-effectiveness-for-stubborn-midlife-belly-fat",
    destination: "/services/peptide-weight-loss/",
  },
  {
    // Root WordPress URL of the same article (404 before this redirect).
    sourcePath: "laser-lipo-effectiveness-for-stubborn-midlife-belly-fat",
    destination: "/services/peptide-weight-loss/",
  },
  {
    // Scheduled CMS post (Payload post id 80, goes live 13 Dec 2026). The
    // service is no longer offered, so the URL must never serve a page. This
    // redirect wins over the route even if the CMS entry is published.
    sourcePath: "blog/lipo-laser-work-stubborn-areas",
    destination: "/services/peptide-weight-loss/",
  },
  {
    sourcePath: "lipo-laser-work-stubborn-areas",
    destination: "/services/peptide-weight-loss/",
  },
  {
    sourcePath: "blog/need-to-know-about-laser-lipo",
    destination: "/services/peptide-weight-loss/",
  },
  {
    sourcePath: "need-to-know-about-laser-lipo",
    destination: "/services/peptide-weight-loss/",
  },
  {
    sourcePath: "blog/eliminate-unwanted-fat-with-invisa-red-laser-treatments",
    destination: "/services/peptide-weight-loss/",
  },
  {
    sourcePath: "eliminate-unwanted-fat-with-invisa-red-laser-treatments",
    destination: "/services/peptide-weight-loss/",
  },
  // Dec 30 2026: pre-rebuild /services/<slug>/ URLs that 404. Each destination
  // is the live page for the same service or condition. URLs with no matching
  // live page (for example /services/trigger-point-injections/) stay 404.
  {
    sourcePath: "services/active-rehab",
    destination: "/services/active-rehab-geneva/",
  },
  {
    // Same condition as the live allergies page. Allergy testing is a related
    // service, not this URL's equivalent.
    sourcePath: "services/allergies",
    destination: "/conditions-treated/allergies/",
  },
  {
    sourcePath: "services/allergy-testing",
    destination: "/services/allergy-testing-geneva/",
  },
  {
    sourcePath: "services/back-pain",
    destination: "/conditions-treated/back-pain/",
  },
  {
    sourcePath: "services/back-pain-2",
    destination: "/conditions-treated/back-pain/",
  },
  {
    sourcePath: "services/bursitis",
    destination: "/conditions-treated/bursitis/",
  },
  {
    sourcePath: "services/foot-pain",
    destination: "/conditions-treated/foot-pain/",
  },
  {
    sourcePath: "services/headaches",
    destination: "/conditions-treated/headaches/",
  },
  {
    sourcePath: "services/herniated-disc",
    destination: "/conditions-treated/herniated-disc/",
  },
  {
    sourcePath: "services/neck-pain",
    destination: "/conditions-treated/neck-pain/",
  },
  {
    sourcePath: "services/shoulder-pain",
    destination: "/conditions-treated/shoulder-pain/",
  },
  {
    sourcePath: "services/tendonitis",
    destination: "/conditions-treated/tendonitis/",
  },
  {
    // No /conditions-treated/knee-pain/ page exists. The live joint-pain page
    // is the knee-pain treatment page (knee-focused copy and video).
    sourcePath: "services/knee-pain",
    destination: "/conditions-treated/joint-pain/",
  },
  {
    sourcePath: "services/neuropathy",
    destination: "/services/peripheral-neuropathy-treatment/",
  },
  {
    sourcePath: "services/prp",
    destination: "/services/prp-injections-geneva/",
  },
] as const;

export type LegacyRedirect = {
  source: string;
  destination: string;
  statusCode: 301;
};

function pair(sourceSlug: string, destination: string): LegacyRedirect[] {
  return [
    { source: `/${sourceSlug}/`, destination, statusCode: 301 },
    { source: `/${sourceSlug}`, destination, statusCode: 301 },
  ];
}

export function buildLegacyRedirects(): LegacyRedirect[] {
  return [
    ...LEGACY_POST_SLUGS.flatMap((slug) =>
      pair(slug, `/blog/${slug}/`),
    ),
    ...LEGACY_ONE_OFF_REDIRECTS.flatMap((entry) =>
      pair(entry.sourceSlug, entry.destination),
    ),
    ...RETIRED_ROUTE_REDIRECTS.flatMap((entry) =>
      pair(entry.sourcePath, entry.destination),
    ),
  ];
}

/**
 * Slashed source paths of every redirect. A URL that redirects must never be
 * listed in the sitemap.
 */
export function redirectSourcePaths(): Set<string> {
  return new Set(
    buildLegacyRedirects()
      .map((item) => item.source)
      .filter((source) => source.endsWith("/")),
  );
}

/** True when /blog/<slug>/ 301s away, so the post must not appear as a card. */
export function isRedirectedBlogSlug(slug: string): boolean {
  return redirectSourcePaths().has(`/blog/${slug}/`);
}
