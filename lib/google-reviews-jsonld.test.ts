import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { buildGoogleReviewsJsonLd } from "./google-reviews-jsonld";
import { googleReviews, googleReviewsMeta } from "./reviews";

describe("buildGoogleReviewsJsonLd", () => {
  it("emits no Review or AggregateRating markup even with reviews and a rating", () => {
    const json = buildGoogleReviewsJsonLd(googleReviews, { ...googleReviewsMeta });
    const text = JSON.stringify(json);
    assert.equal(text.includes("AggregateRating"), false);
    assert.equal(text.includes("\"Review\""), false);
    assert.equal("review" in json, false);
    assert.equal("aggregateRating" in json, false);
    assert.equal(json["@type"], "MedicalClinic");
  });

  it("home page source no longer adds aggregateRating to the clinic JSON-LD", () => {
    const src = readFileSync(new URL("../app/(site)/page.tsx", import.meta.url), "utf8");
    assert.equal(src.includes("AggregateRating"), false);
    assert.equal(src.includes("aggregateRating"), false);
  });
});
