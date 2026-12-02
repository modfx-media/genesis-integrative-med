"use client";

import { useEffect } from "react";

import {
  classifyHref,
  isLeadConnectorContactMessage,
  isPastHandshake,
  leadTypeFromWidgetSrc,
  widgetIdFromSrc,
} from "@/lib/analytics/lead-events";

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

/** Send a GA4 event through the existing gtag setup. */
function sendEvent(name: string, params: Record<string, string | number>) {
  try {
    const w = window as GtagWindow;
    if (typeof w.gtag === "function") {
      w.gtag("event", name, params);
      return;
    }
    // gtag.js has not defined window.gtag yet: queue in the same shape it uses.
    w.dataLayer = w.dataLayer || [];
    const queue = function () {
      // gtag.js only reads Arguments objects from dataLayer, not arrays.
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    } as (...args: unknown[]) => void;
    queue("event", name, params);
  } catch {
    // Tracking must never break the page.
  }
}

/**
 * GA4 lead events with no visible output:
 *  - click_to_call on tel: links
 *  - click_email on mailto: links
 *  - generate_lead when a LeadConnector form or booking iframe reports a contact
 */
export default function LeadTracking() {
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    const mountedAt = Date.now();
    const iframeLoadedAt = new WeakMap<Element, number>();
    const reported = new WeakSet<Element>();
    const lastClick = { key: "", at: 0 };

    const onClick = (event: MouseEvent) => {
      try {
        const target = event.target;
        if (typeof Element === "undefined" || !(target instanceof Element)) return;
        if (typeof target.closest !== "function") return;
        const anchor = target.closest("a[href]");
        if (!anchor) return;
        const link = classifyHref(anchor.getAttribute("href"));
        if (!link) return;
        const key = `${link.kind}:${link.value}`;
        const now = Date.now();
        if (lastClick.key === key && now - lastClick.at < 1000) return;
        lastClick.key = key;
        lastClick.at = now;
        const page_path = window.location.pathname;
        if (link.kind === "tel") {
          sendEvent("click_to_call", {
            phone_number: link.value,
            link_url: `tel:${link.value}`,
            page_path,
            transport_type: "beacon",
          });
        } else {
          sendEvent("click_email", {
            email_address: link.value,
            link_url: `mailto:${link.value}`,
            page_path,
            transport_type: "beacon",
          });
        }
      } catch {
        // ignore
      }
    };

    // load does not bubble; capture it to time each widget iframe.
    const onLoadCapture = (event: Event) => {
      const el = event.target;
      if (typeof HTMLIFrameElement !== "undefined" && el instanceof HTMLIFrameElement) {
        iframeLoadedAt.set(el, Date.now());
      }
    };

    const onMessage = (event: MessageEvent) => {
      try {
        if (!isLeadConnectorContactMessage(event.data)) return;
        const frames = document.querySelectorAll("iframe");
        for (let i = 0; i < frames.length; i += 1) {
          const frame = frames[i];
          if (!frame || frame.contentWindow !== event.source) continue;
          const src = frame.getAttribute("src") || frame.getAttribute("data-src") || "";
          const lead_type = leadTypeFromWidgetSrc(src);
          if (!lead_type) return;
          let expectedOrigin = "";
          try {
            expectedOrigin = new URL(src).origin;
          } catch {
            return;
          }
          if (event.origin !== expectedOrigin) return;
          if (reported.has(frame)) return;
          const loadedAt = iframeLoadedAt.get(frame) ?? mountedAt;
          if (!isPastHandshake(loadedAt, Date.now())) return;
          reported.add(frame);
          sendEvent("generate_lead", {
            lead_type,
            form_id: widgetIdFromSrc(src),
            method: "leadconnector_iframe",
            page_path: window.location.pathname,
          });
          return;
        }
      } catch {
        // ignore
      }
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("load", onLoadCapture, true);
    window.addEventListener("message", onMessage);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("load", onLoadCapture, true);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  return null;
}
