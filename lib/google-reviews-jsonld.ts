import type { GoogleReview, GoogleReviewsMeta } from "./reviews";

// Review and AggregateRating markup was removed. Google does not show
// review stars for a business's own reviews of itself (self-serving
// reviews on LocalBusiness/Organization), and the policy risk is not worth
// it. The visible Google reviews on the site are unchanged. The arguments
// are kept so existing callers do not have to change.
export function buildGoogleReviewsJsonLd(
  reviews: GoogleReview[],
  meta: GoogleReviewsMeta,
) {
  void reviews;
  void meta;

  return {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: "Genesis Integrative Medicine",
    url: "https://genesisintegrativemed.com/",
  };
}
