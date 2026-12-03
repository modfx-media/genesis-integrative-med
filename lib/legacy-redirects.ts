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
  "need-to-know-about-laser-lipo",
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
  "eliminate-unwanted-fat-with-invisa-red-laser-treatments",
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
] as const;

export const LEGACY_ONE_OFF_REDIRECTS = [
  {
    // WordPress post was not migrated; no /blog/<slug>/ exists.
    // Closest live page: the services index (IV nutrition is no longer a
    // published service route).
    sourceSlug: "improve-your-overall-wellness-with-iv-nutrition-therapy",
    destination: "/services/",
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
  ];
}
