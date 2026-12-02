/**
 * Pure helpers for GA4 lead tracking. No DOM access at import time, so these
 * are safe to unit test in Node and safe to bundle for Safari/WebKit.
 */

export type LinkClassification =
  | { kind: "tel"; value: string }
  | { kind: "mailto"; value: string }
  | null;

/** Classify an href as a phone or email link. Anything else returns null. */
export function classifyHref(href: string | null | undefined): LinkClassification {
  if (typeof href !== "string") return null;
  const trimmed = href.trim();
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("tel:")) {
    return { kind: "tel", value: trimmed.slice(4).replace(/[^\d+]/g, "") };
  }
  if (lower.startsWith("mailto:")) {
    const address = trimmed.slice(7).split("?")[0] ?? "";
    return { kind: "mailto", value: decodeURIComponentSafe(address).toLowerCase() };
  }
  return null;
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * The LeadConnector (HighLevel) iframe talks to its parent with array
 * messages such as ["set-sticky-contacts", ...]. That message is sent once the
 * widget has identified a contact, i.e. after a submit or a booking.
 */
export function isLeadConnectorContactMessage(data: unknown): boolean {
  return Array.isArray(data) && data[0] === "set-sticky-contacts";
}

/** "booking" for calendar widgets, "form" for form widgets, null otherwise. */
export function leadTypeFromWidgetSrc(src: string | null | undefined): "form" | "booking" | null {
  if (typeof src !== "string") return null;
  const match = /^https:\/\/[^/]+\/widget\/(form|booking)\/([A-Za-z0-9_-]+)/.exec(src);
  return match ? (match[1] as "form" | "booking") : null;
}

export function widgetIdFromSrc(src: string | null | undefined): string {
  if (typeof src !== "string") return "";
  const match = /\/widget\/(?:form|booking)\/([A-Za-z0-9_-]+)/.exec(src);
  return match?.[1] ?? "";
}

/** Ignore the widget's load-time handshake; real submits take longer than this. */
export const HANDSHAKE_GRACE_MS = 5000;

export function isPastHandshake(loadedAt: number, now: number): boolean {
  return now - loadedAt >= HANDSHAKE_GRACE_MS;
}
