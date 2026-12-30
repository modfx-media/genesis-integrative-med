import { cache } from "react";
import { getPayload, type Where } from "payload";
import config from "@payload-config";

import { cachedCmsRead, cmsCollectionTag, cmsGlobalTag } from "./cache";
import { withCMS } from "./safe";
import { fromPublicPath } from "./urls";

export const getCMS = cache(async () => {
  return getPayload({ config });
});

export function cmsConfigured(): boolean {
  return Boolean(
    (process.env.DATABASE_URL || process.env.POSTGRES_URL) && process.env.PAYLOAD_SECRET,
  );
}

export function publishedWhere(clause: Where): Where {
  return { and: [clause, { _status: { equals: "published" } }] };
}

export type RoutedDoc = {
  collection: "pages" | "posts";
  doc: Record<string, unknown>;
};

const readPublishedRoutedContent = cachedCmsRead(
  "cms-routed-published",
  async (path: string): Promise<RoutedDoc | null> => {
    const payload = await getCMS();
    const opts = { limit: 1, depth: 1, draft: false, overrideAccess: false } as const;

    const page = (
      await payload.find({
        collection: "pages",
        where: publishedWhere({ path: { equals: path } }),
        ...opts,
      })
    ).docs[0];
    if (page) return { collection: "pages", doc: page as unknown as Record<string, unknown> };

    const post = (
      await payload.find({
        collection: "posts",
        where: publishedWhere({ path: { equals: path } }),
        ...opts,
      })
    ).docs[0];
    if (post) return { collection: "posts", doc: post as unknown as Record<string, unknown> };

    return null;
  },
  [cmsCollectionTag("pages"), cmsCollectionTag("posts")],
);

/** Published routed document for a public path. Cached; never reads drafts. */
export async function queryRoutedContentByPath(
  publicOrCmsPath: string,
): Promise<RoutedDoc | null> {
  if (!cmsConfigured()) return null;
  const path = fromPublicPath(publicOrCmsPath);
  return withCMS(() => readPublishedRoutedContent(path), null, `routed content ${path}`);
}

/** Latest draft (or published) routed document. Uncached; only for /next/draft. */
export async function queryDraftRoutedContentByPath(
  publicOrCmsPath: string,
): Promise<RoutedDoc | null> {
  if (!cmsConfigured()) return null;
  const path = fromPublicPath(publicOrCmsPath);
  return withCMS(
    async () => {
      const payload = await getCMS();
      const opts = { limit: 1, depth: 1, draft: true, overrideAccess: true } as const;
      const page = (
        await payload.find({
          collection: "pages",
          where: { path: { equals: path } },
          ...opts,
        })
      ).docs[0];
      if (page) return { collection: "pages", doc: page as unknown as Record<string, unknown> };
      const post = (
        await payload.find({
          collection: "posts",
          where: { path: { equals: path } },
          ...opts,
        })
      ).docs[0];
      if (post) return { collection: "posts", doc: post as unknown as Record<string, unknown> };
      return null;
    },
    null,
    `draft routed content ${path}`,
  );
}

const readPublishedPagesForSitemap = cachedCmsRead(
  "cms-sitemap-pages",
  async (): Promise<Record<string, unknown>[]> => {
    const payload = await getCMS();
    const result = await payload.find({
      collection: "pages",
      where: {
        and: [
          { _status: { equals: "published" } },
          { noIndex: { not_equals: true } },
          { excludeFromSitemap: { not_equals: true } },
        ],
      },
      limit: 5000,
      depth: 0,
      draft: false,
      overrideAccess: false,
    });
    return result.docs as unknown as Record<string, unknown>[];
  },
  [cmsCollectionTag("pages")],
);

export async function queryPublishedPagesForSitemap(): Promise<Record<string, unknown>[]> {
  if (!cmsConfigured()) return [];
  // Strict: a failed read must throw so sitemap regeneration keeps the last
  // good XML instead of caching a list that dropped CMS URLs or exclusions.
  return readPublishedPagesForSitemap();
}

const readPublishedPostsForSitemap = cachedCmsRead(
  "cms-sitemap-posts",
  async (): Promise<Record<string, unknown>[]> => {
    const payload = await getCMS();
    const result = await payload.find({
      collection: "posts",
      where: { _status: { equals: "published" } },
      limit: 5000,
      depth: 0,
      draft: false,
      overrideAccess: false,
      pagination: false,
    });
    return result.docs as unknown as Record<string, unknown>[];
  },
  [cmsCollectionTag("posts")],
);

export async function queryPublishedPostsForSitemap(): Promise<Record<string, unknown>[]> {
  if (!cmsConfigured()) return [];
  return readPublishedPostsForSitemap();
}

const readHeaderGlobal = cachedCmsRead(
  "cms-global-header",
  async () => (await getCMS()).findGlobal({ slug: "header", draft: false }),
  [cmsGlobalTag("header")],
);

const readFooterGlobal = cachedCmsRead(
  "cms-global-footer",
  async () => (await getCMS()).findGlobal({ slug: "footer", draft: false }),
  [cmsGlobalTag("footer")],
);

const readSiteSettingsGlobal = cachedCmsRead(
  "cms-global-site-settings",
  async () => (await getCMS()).findGlobal({ slug: "site-settings", draft: false }),
  [cmsGlobalTag("site-settings")],
);

export async function getHeaderGlobal() {
  if (!cmsConfigured()) return null;
  return withCMS(() => readHeaderGlobal(), null, "header global");
}

export async function getFooterGlobal() {
  if (!cmsConfigured()) return null;
  return withCMS(() => readFooterGlobal(), null, "footer global");
}

export async function getSiteSettingsGlobal() {
  if (!cmsConfigured()) return null;
  return withCMS(() => readSiteSettingsGlobal(), null, "site settings global");
}
