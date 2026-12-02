import assert from "node:assert/strict";
import test from "node:test";

import {
  classifyHref,
  HANDSHAKE_GRACE_MS,
  isLeadConnectorContactMessage,
  isPastHandshake,
  leadTypeFromWidgetSrc,
  widgetIdFromSrc,
} from "./lead-events";

test("classifyHref handles tel and mailto", () => {
  assert.deepEqual(classifyHref("tel:+16308458925"), { kind: "tel", value: "+16308458925" });
  assert.deepEqual(classifyHref("TEL:(630) 845-8925"), { kind: "tel", value: "6308458925" });
  assert.deepEqual(classifyHref("mailto:info@genesisintegrativemed.com"), {
    kind: "mailto",
    value: "info@genesisintegrativemed.com",
  });
  assert.deepEqual(classifyHref("mailto:Info@Example.com?subject=Hi"), {
    kind: "mailto",
    value: "info@example.com",
  });
});

test("classifyHref ignores other links", () => {
  assert.equal(classifyHref("/contact/"), null);
  assert.equal(classifyHref("https://example.com"), null);
  assert.equal(classifyHref(""), null);
  assert.equal(classifyHref(null), null);
  assert.equal(classifyHref(undefined), null);
});

test("isLeadConnectorContactMessage only matches set-sticky-contacts arrays", () => {
  assert.equal(isLeadConnectorContactMessage(["set-sticky-contacts", "a", "b", "c", ""]), true);
  assert.equal(isLeadConnectorContactMessage(["fetch-sticky-contacts"]), false);
  assert.equal(isLeadConnectorContactMessage({ type: "set-sticky-contacts" }), false);
  assert.equal(isLeadConnectorContactMessage("set-sticky-contacts"), false);
  assert.equal(isLeadConnectorContactMessage(null), false);
});

test("widget src parsing", () => {
  const form = "https://api.leadconnectorhq.com/widget/form/ui8Cws8VEvRRDMpmSR8J";
  const booking = "https://api.leadconnectorhq.com/widget/booking/arjP5TnMoJyvrPcTYI8Z";
  assert.equal(leadTypeFromWidgetSrc(form), "form");
  assert.equal(leadTypeFromWidgetSrc(booking), "booking");
  assert.equal(leadTypeFromWidgetSrc("https://www.google.com/maps?q=x"), null);
  assert.equal(leadTypeFromWidgetSrc(undefined), null);
  assert.equal(widgetIdFromSrc(form), "ui8Cws8VEvRRDMpmSR8J");
  assert.equal(widgetIdFromSrc("https://x.com/y"), "");
});

test("handshake grace window", () => {
  assert.equal(isPastHandshake(1000, 1000 + HANDSHAKE_GRACE_MS - 1), false);
  assert.equal(isPastHandshake(1000, 1000 + HANDSHAKE_GRACE_MS), true);
});
