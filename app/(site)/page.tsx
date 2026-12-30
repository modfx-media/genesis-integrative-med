import type { Metadata } from "next";

import { CMSRoute } from "@/lib/cms/CMSRoute";
import { cmsMetadata } from "@/lib/cms/metadata";

import { GoogleReviews } from "@/app/components/home/GoogleReviews";
import { HomeFaq } from "@/app/components/home/HomeFaq";
import { HomeTestimonials } from "@/app/components/home/HomeTestimonials";
import {
  ConditionsShowcase,
  ConditionsStripSection,
  ContactSection,
  DoctorSnippet,
  GetStartedSection,
  HomeHero,
  InsuranceStrip,
  ServiceCards,
  ServicesShowcase,
  SurgeriesSection,
  UnlockPainFreeSection,
  VideosShowcase,
  WhyChooseUsSection,
  WhyIntegrativeMedicine,
} from "@/app/components/home/HomeSections";
import { HOME_FAQ, HOME_META } from "@/app/lib/home-content";
import { SITE_ORIGIN } from "@/app/lib/site-config";
import { getDisplayedGoogleReviews } from "@/lib/google-reviews";

export const revalidate = 3600;

const CANONICAL = `${SITE_ORIGIN}/`;

/**
 * Fallback homepage SEO title used when Payload has no published `meta.title`.
 * Live pages with a published home document still render `pages.meta.title`
 * as written (see cmsMetadata / PR #4). The intended live value is HOME_META.title.
 */
const SEO_TITLE = HOME_META.title;

const FALLBACK_METADATA: Metadata = {
  title: { absolute: SEO_TITLE },
  description: HOME_META.description,
  alternates: { canonical: CANONICAL },
  openGraph: {
    type: "website",
    url: CANONICAL,
    siteName: "Genesis Integrative Medicine",
    title: SEO_TITLE,
    description: HOME_META.description,
    images: [
      {
        url: HOME_META.ogImage,
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata("/", FALLBACK_METADATA);
}

/**
 * JSON-LD graph, replicated from the live homepage per the migration brief.
 * Values preserved verbatim; only @id / url resolve to the canonical origin.
 * Image URLs point to local assets and the MedicalClinic NAP fields have
 * been aligned with the displayed phone number (see fix notes below).
 */
const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": CANONICAL,
      url: CANONICAL,
      name: HOME_META.title,
      isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
      primaryImageOfPage: { "@id": `${SITE_ORIGIN}/#primaryimage` },
      image: { "@id": `${SITE_ORIGIN}/#primaryimage` },
      thumbnailUrl: HOME_META.ogImage,
      datePublished: "2024-03-08T11:34:48+00:00",
      dateModified: "2026-04-09T10:44:48+00:00",
      description: HOME_META.description,
      breadcrumb: { "@id": `${SITE_ORIGIN}/#breadcrumb` },
      inLanguage: "en-US",
      potentialAction: [{ "@type": "ReadAction", target: [CANONICAL] }],
    },
    {
      "@type": "ImageObject",
      inLanguage: "en-US",
      "@id": `${SITE_ORIGIN}/#primaryimage`,
      url: HOME_META.ogImage,
      contentUrl: HOME_META.ogImage,
      width: 500,
      height: 104,
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_ORIGIN}/#breadcrumb`,
      itemListElement: [{ "@type": "ListItem", position: 1, name: "Home" }],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      url: CANONICAL,
      name: "Genesis Integrative Medicine",
      description: "Integrative Medical Office | Pain Management Clinic",
      potentialAction: [
        {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_ORIGIN}/?s={search_term_string}`,
          },
          "query-input": {
            "@type": "PropertyValueSpecification",
            valueRequired: true,
            valueName: "search_term_string",
          },
        },
      ],
      inLanguage: "en-US",
    },
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQ.items.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default async function Home() {
  const { meta } = await getDisplayedGoogleReviews();
  // No star-rating markup here: self-serving review schema was removed.
  // The single MedicalClinic entity is emitted sitewide from the layout.

  return (
    <CMSRoute path={"/"}>
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <HomeHero
        rating={meta.rating}
        reviewCount={meta.reviewCount}
        reviewsUrl={meta.reviewsUrl}
      />
      <InsuranceStrip />
      <ServiceCards />
      <ServicesShowcase />
      <WhyIntegrativeMedicine />
      <SurgeriesSection />
      <UnlockPainFreeSection />
      <DoctorSnippet />
      <WhyChooseUsSection />
      <GoogleReviews>
        {({ reviews, meta: reviewMeta }) => (
          <HomeTestimonials
            items={reviews.map((review) => ({
              name: review.name,
              quote: review.quote,
              when: review.relativeTime ?? "Posted on Google",
            }))}
            rating={reviewMeta.rating}
            reviewCount={reviewMeta.reviewCount}
            reviewsUrl={reviewMeta.reviewsUrl}
          />
        )}
      </GoogleReviews>
      <ConditionsShowcase />
      <ConditionsStripSection reviewsUrl={meta.reviewsUrl} />
      <VideosShowcase />
      <GetStartedSection />
      <HomeFaq />
      <ContactSection />
    </>
  </CMSRoute>
  );
}
