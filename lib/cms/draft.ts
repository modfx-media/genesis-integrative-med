/** Set by Draft Mode (`draftMode().enable()`). Its presence routes public URLs to /next/draft. */
export const DRAFT_BYPASS_COOKIE = "__prerender_bypass";
export const DRAFT_PARAM = "cms_draft";
export const DRAFT_OFF = "off";

export function draftOffHref(publicPath: string): string {
  return `${publicPath}?${DRAFT_PARAM}=${DRAFT_OFF}`;
}
