import { cache } from "react";
import { unstable_cache } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { serveUncachedFallback } from "./cms/fallback";
import {
  fiveStarReviews,
  googleReviewsMeta,
  isFiveStarReview,
  type GoogleReview,
  type GoogleReviewsMeta,
} from "./reviews";

const REVIEWS_REVALIDATE_SECONDS = 60 * 60 * 24 * 3;
const PLACES_TIMEOUT_MS = 5000;
const PLACES_FIELD_MASK = "id,rating,userRatingCount,googleMapsUri,reviews";

export type GoogleReviewsPayload = {
  reviews: GoogleReview[];
  meta: GoogleReviewsMeta;
};

type PlacesReview = {
  rating?: number;
  relativePublishTimeDescription?: string;
  text?: { text?: string };
  originalText?: { text?: string };
  authorAttribution?: { displayName?: string };
};

type PlacesDetailsResponse = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: PlacesReview[];
  error?: { message?: string; status?: string };
};

function fallbackPayload(): GoogleReviewsPayload {
  return {
    reviews: fiveStarReviews,
    meta: {
      ...googleReviewsMeta,
      fiveStarCount: fiveStarReviews.length,
    },
  };
}

function mapPlaceReview(review: PlacesReview): GoogleReview | null {
  const quote = (review.text?.text ?? review.originalText?.text ?? "").trim();
  const name = review.authorAttribution?.displayName?.trim() ?? "";
  const rating = review.rating ?? 0;

  // Exact 5 only. Drop 4, 4.5, empty text, and nameless authors here.
  if (rating !== 5 || !quote || !name) return null;

  return {
    quote,
    name,
    rating: 5,
    relativeTime: review.relativePublishTimeDescription,
  };
}

function normalizeReviewText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u2018\u2019\u201a\u201b]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function reviewKey(review: GoogleReview): string {
  return `${normalizeReviewText(review.name)}|${normalizeReviewText(review.quote).slice(0, 160)}`;
}

function mergeFiveStarReviews(
  live: GoogleReview[],
  fallback: GoogleReview[],
): GoogleReview[] {
  const seen = new Set<string>();
  const merged: GoogleReview[] = [];

  for (const review of [...live, ...fallback]) {
    if (!isFiveStarReview(review)) continue;
    const key = reviewKey(review);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(review);
  }

  return merged;
}

/**
 * Live Places payload only. Throws on any failure so fallback reviews or
 * counts are never written into the fetch / data cache.
 */
export async function fetchLiveGoogleReviews(): Promise<GoogleReviewsPayload> {
  const apiKey =
    process.env.GOOGLE_PLACES_API_KEY?.trim() ||
    process.env.GOOGLE_API_KEY?.trim();
  const placeId =
    process.env.GOOGLE_PLACE_ID?.trim() || googleReviewsMeta.placeId;

  if (!apiKey || placeId.startsWith("REPLACE_")) {
    throw new Error("Google Places credentials are not configured");
  }

  const response = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": PLACES_FIELD_MASK,
      },
      signal: AbortSignal.timeout(PLACES_TIMEOUT_MS),
      next: {
        revalidate: REVIEWS_REVALIDATE_SECONDS,
        tags: ["google-reviews"],
      },
    },
  );

  const data = (await response.json()) as PlacesDetailsResponse;

  if (!response.ok || data.error) {
    throw new Error(
      data.error?.message ?? response.statusText ?? "Google Places request failed",
    );
  }

  if (typeof data.userRatingCount !== "number") {
    throw new Error("Google Places response did not include a review count");
  }

  const liveReviews = (data.reviews ?? [])
    .map(mapPlaceReview)
    .filter((review): review is GoogleReview => review !== null)
    .filter(isFiveStarReview);

  const reviews = mergeFiveStarReviews(liveReviews, fiveStarReviews);

  if (reviews.length === 0) {
    throw new Error("Google Places response produced no displayable reviews");
  }

  return {
    reviews,
    meta: {
      rating: data.rating ?? googleReviewsMeta.rating,
      reviewCount: data.userRatingCount,
      fiveStarCount: reviews.length,
      placeId,
      reviewsUrl: data.googleMapsUri ?? googleReviewsMeta.reviewsUrl,
    },
  };
}

const cachedLiveGoogleReviews = unstable_cache(
  fetchLiveGoogleReviews,
  ["google-reviews-live"],
  {
    revalidate: REVIEWS_REVALIDATE_SECONDS,
    tags: ["google-reviews"],
  },
);

/**
 * Places API (New), then 5-star reviews with text only.
 * Google returns at most 5 most-relevant reviews. Filter that set, then
 * keep every verified 5-star quote already on file for this business.
 * A failed Places read is not cached: the page falls back for this request
 * only, after `connection()`, so ISR keeps the last good review count.
 */
const readLiveGoogleReviews = cache(() => cachedLiveGoogleReviews());

export async function getDisplayedGoogleReviews(): Promise<GoogleReviewsPayload> {
  try {
    return await readLiveGoogleReviews();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Google Places reviews fetch error:", error);
    return serveUncachedFallback(fallbackPayload());
  }
}
