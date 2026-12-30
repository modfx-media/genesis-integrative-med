import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { buildMedicalClinicJsonLd, CLINIC_ID } from "../app/lib/clinic-jsonld";

describe("buildMedicalClinicJsonLd", () => {
  it("emits one Geneva clinic with Suite C, footer hours, and sameAs profiles", () => {
    const json = buildMedicalClinicJsonLd();
    assert.equal(json["@type"], "MedicalClinic");
    assert.equal(json["@id"], CLINIC_ID);
    assert.equal(json.telephone, "630-845-8925");
    assert.equal(json.faxNumber, "630-845-8965");
    assert.equal(json.address.streetAddress, "1881 S. Randall Rd, Suite C");
    assert.equal(json.address.addressLocality, "Geneva");
    assert.equal(json.openingHoursSpecification.length, 4);
    assert.equal(json.sameAs.includes("https://maps.google.com/?cid=10535579833967233480"), true);
    assert.equal(json.sameAs.some((url) => url.includes("facebook.com")), true);
    assert.equal(json.sameAs.some((url) => url.includes("instagram.com")), true);
    assert.equal(json.sameAs.some((url) => url.includes("yelp.com")), true);
    assert.equal(json.employee.length, 3);
    assert.equal(json.employee[0]?.name, "Nathan Conroy, DC");
    assert.equal(json.employee[0]?.honorificSuffix, "DC");
  });

  it("homepage source no longer emits a Physician named as the clinic", () => {
    const src = readFileSync(new URL("../app/(site)/page.tsx", import.meta.url), "utf8");
    assert.equal(src.includes('"@type": "Physician"'), false);
    assert.equal(src.includes("reviewedBy"), false);
  });
});
