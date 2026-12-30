/**
 * Canonical MedicalClinic JSON-LD for Genesis Integrative Medicine.
 *
 * The practice has one physical location: 1881 S. Randall Rd, Suite C,
 * Geneva, IL 60134. Duplicate Physician / MedicalClinic nodes for that
 * same address should resolve to this @id.
 *
 * Hours match the visible footer and contact page (`CONTACT.hours`):
 * Mon/Wed 9AM–12PM and 3PM–6PM, Tue/Thu 3PM–6PM, Friday 9AM–12PM.
 */

import { CONTACT, PROVIDERS, SITE_ORIGIN } from "./site-config";

export const CLINIC_ID = `${SITE_ORIGIN}/#medicalclinic`;

export const CLINIC_SAME_AS = [
  CONTACT.reviewsUrl,
  CONTACT.social.facebook,
  CONTACT.social.instagram,
  CONTACT.social.yelp,
] as const;

export const CLINIC_HOURS = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Wednesday"],
    opens: "09:00",
    closes: "12:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Wednesday"],
    opens: "15:00",
    closes: "18:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Tuesday", "Thursday"],
    opens: "15:00",
    closes: "18:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: "Friday",
    opens: "09:00",
    closes: "12:00",
  },
] as const;

function providerId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${SITE_ORIGIN}/our-providers/#${slug}`;
}

/** Existing /our-providers/ Person for Nathan Conroy, enriched in place. */
export const NATHAN_CONROY_PERSON = {
  "@type": "Person" as const,
  "@id": `${SITE_ORIGIN}/our-providers/#nathan-conroy`,
  name: "Nathan Conroy, DC",
  honorificPrefix: "Dr.",
  honorificSuffix: "DC",
  jobTitle: "Chiropractic & Physical Medicine",
  image: `${SITE_ORIGIN}/images/providers/nathan-conroy-zoom.jpg`,
  url: `${SITE_ORIGIN}/our-providers/`,
  worksFor: { "@id": CLINIC_ID },
};

/** Person nodes for providers, using only names and credentials shown on the site. */
export const CLINIC_EMPLOYEES = PROVIDERS.map((provider) => {
  if (provider.name === "Nathan Conroy") return NATHAN_CONROY_PERSON;
  return {
    "@type": "Person" as const,
    "@id": providerId(provider.name),
    name: provider.name,
    honorificSuffix: provider.credentials,
    jobTitle: provider.title,
    image: `${SITE_ORIGIN}${provider.image}`,
    url: `${SITE_ORIGIN}${provider.href}`,
    worksFor: { "@id": CLINIC_ID },
  };
});

export function buildMedicalClinicJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    "@id": CLINIC_ID,
    name: "Genesis Integrative Medicine",
    image: `${SITE_ORIGIN}/images/logo/Genesis_Logo.png`,
    url: `${SITE_ORIGIN}/`,
    telephone: CONTACT.phoneDisplay,
    faxNumber: CONTACT.faxDisplay,
    email: CONTACT.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.address.street,
      addressLocality: "Geneva",
      addressRegion: "IL",
      postalCode: "60134",
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 41.8682334,
      longitude: -88.3397087,
    },
    openingHoursSpecification: CLINIC_HOURS,
    sameAs: [...CLINIC_SAME_AS],
    employee: CLINIC_EMPLOYEES,
  };
}
