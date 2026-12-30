import type { Metadata } from "next";

import { CMSRoute } from "@/lib/cms/CMSRoute";
import { cmsMetadata } from "@/lib/cms/metadata";

import TestimonialsPageView from "@/app/components/testimonials/TestimonialsPageView";
import { HOME_META } from "@/app/lib/home-content";
import { SITE_ORIGIN } from "@/app/lib/site-config";
import { getDisplayedGoogleReviews } from "@/lib/google-reviews";
import { isFiveStarReview } from "@/lib/reviews";

export const revalidate = 3600;

const CANONICAL = "https://genesisintegrativemed.com/testimonials/";

const TITLE = "Testimonials | Genesis Integrative Medicine";
/**
 * Document title that was live before the published Payload page stopped
 * resolving. It already includes the brand. cmsMetadata marks that absolute
 * so the layout template cannot append the brand again.
 */
const SEO_TITLE =
  "Patient Testimonials & Pain Recovery in Geneva, IL | Genesis Integrative Medicine";
const DESCRIPTION =
  "Read 5-star Google reviews from patients of Genesis Integrative Medicine in Geneva, IL. Verified testimonials in their own words.";

const FALLBACK_METADATA: Metadata = {
  title: SEO_TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: {
    type: "article",
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    siteName: "Genesis Integrative Medicine",
    locale: "en_US",
    images: [{ url: HOME_META.ogImage }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HOME_META.ogImage],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata("/testimonials", FALLBACK_METADATA);
}

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": CANONICAL,
        url: CANONICAL,
        name: TITLE,
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        description: DESCRIPTION,
        breadcrumb: { "@id": `${CANONICAL}#breadcrumb` },
        inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${CANONICAL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Testimonials" },
        ],
      },
    ],
  },
];

export default async function TestimonialsPage() {
  const { reviews, meta } = await getDisplayedGoogleReviews();
  const visible = reviews.filter(isFiveStarReview);

  return (
    <CMSRoute path={"/testimonials"}>
    <>
      {jsonLd.map((block, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}
      <TestimonialsPageView
        reviews={visible.map((review) => ({
          name: review.name,
          quote: review.quote,
          when: review.relativeTime ?? "Posted on Google",
        }))}
        rating={meta.rating}
        reviewCount={meta.reviewCount}
        reviewsUrl={meta.reviewsUrl}
      />
    </>
  </CMSRoute>
  );
}
