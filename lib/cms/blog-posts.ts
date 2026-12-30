import type { Payload, Where } from "payload";

import type { BlogPost } from "@/app/lib/blog-content";
import type { BlogPostContent } from "@/app/lib/blog-post-content";

import { cachedCmsRead, cmsCollectionTag } from "./cache";
import { isNextProductionBuild, serveUncachedFallback } from "./fallback";
import { cmsPostToCard, isSlug, payloadPostToBlogContent, siteOrigin } from "./map-blog-post";
import { cmsConfigured, getCMS, publishedWhere } from "./queries";
import { withCMS } from "./safe";
import { fromPublicPath } from "./urls";

/**
 * Production posts live in Payload. Local dev often has no database, so the
 * blog index would miss every post that exists only on the live site.
 * Read those published posts from the public API instead.
 */
const LIVE_POSTS_ORIGIN = "https://genesisintegrativemed.com";

async function loadLivePublishedPosts(): Promise<BlogPostContent[]> {
  const posts: BlogPostContent[] = [];
  const seen = new Set<string>();
  for (let page = 1; page <= 20; page += 1) {
    const url = new URL("/api/posts", LIVE_POSTS_ORIGIN);
    url.searchParams.set("limit", "100");
    url.searchParams.set("page", String(page));
    url.searchParams.set("depth", "1");
    url.searchParams.set("sort", "-postDate");
    url.searchParams.set("where[_status][equals]", "published");
    const response = await fetch(url, { next: { revalidate: 3600 } });
    if (!response.ok) {
      throw new Error(`[cms] live blog fetch failed: ${response.status}`);
    }
    const json = (await response.json()) as {
      docs?: Record<string, unknown>[];
      hasNextPage?: boolean;
    };
    for (const doc of json.docs ?? []) {
      if (doc._status && doc._status !== "published") continue;
      const post = payloadPostToBlogContent(doc);
      if (!post || seen.has(post.slug)) continue;
      seen.add(post.slug);
      posts.push(post);
    }
    if (!json.hasNextPage) break;
  }
  return posts;
}

const readPublishedCmsPosts = cachedCmsRead(
  "cms-published-posts",
  async (): Promise<BlogPostContent[]> => {
    const payload = await getCMS();
    const posts: BlogPostContent[] = [];
    const seen = new Set<string>();
    let page = 1;
    while (page <= 50) {
      const result = await payload.find({
        collection: "posts",
        where: { _status: { equals: "published" } },
        depth: 1,
        draft: false,
        overrideAccess: false,
        limit: 100,
        page,
      });
      for (const doc of result.docs) {
        const post = payloadPostToBlogContent(doc as unknown as Record<string, unknown>);
        if (!post || seen.has(post.slug)) continue;
        seen.add(post.slug);
        posts.push(post);
      }
      if (!result.hasNextPage) break;
      page += 1;
    }
    return posts;
  },
  [cmsCollectionTag("posts")],
);

async function loadPublishedCmsPosts(): Promise<BlogPostContent[]> {
  if (!cmsConfigured()) {
    try {
      return await loadLivePublishedPosts();
    } catch (error) {
      console.error("[cms] live blog fetch failed", error);
      return serveUncachedFallback([]);
    }
  }
  return withCMS(() => readPublishedCmsPosts(), [], "published posts");
}

export async function listPublishedCmsPosts(): Promise<BlogPostContent[]> {
  return loadPublishedCmsPosts();
}

export async function listPublishedCmsSlugs(): Promise<string[]> {
  const posts = await loadPublishedCmsPosts();
  return posts.map((post) => post.slug);
}

export async function listPublishedCmsCards(): Promise<BlogPost[]> {
  const posts = await loadPublishedCmsPosts();
  return posts.map(cmsPostToCard);
}

async function findCmsPostBySlug(
  payload: Payload,
  slug: string,
  draft: boolean,
): Promise<BlogPostContent | null> {
  const opts = { limit: 1, depth: 1, draft, overrideAccess: draft } as const;
  const scoped = (clause: Where): Where => (draft ? clause : publishedWhere(clause));

  const byPath = await payload.find({
    collection: "posts",
    where: scoped({ path: { equals: fromPublicPath(`/blog/${slug}`) } }),
    ...opts,
  });
  const pathDoc = byPath.docs[0];
  if (pathDoc) return payloadPostToBlogContent(pathDoc as unknown as Record<string, unknown>);

  const bySlug = await payload.find({
    collection: "posts",
    where: scoped({ slug: { equals: slug } }),
    ...opts,
  });
  const slugDoc = bySlug.docs[0];
  if (!slugDoc) return null;
  const post = payloadPostToBlogContent(slugDoc as unknown as Record<string, unknown>);
  if (!post) return null;
  if (post.slug === slug) return post;
  return {
    ...post,
    slug,
    meta: {
      ...post.meta,
      canonical: `${siteOrigin()}/blog/${post.slug}/`,
    },
  };
}

const readPublishedCmsPostBySlug = cachedCmsRead(
  "cms-post-by-slug",
  async (slug: string): Promise<BlogPostContent | null> => {
    return findCmsPostBySlug(await getCMS(), slug, false);
  },
  [cmsCollectionTag("posts")],
);

/** Published post for this URL. Cached; drafts come from getDraftCmsBlogPost. */
export async function getCmsBlogPost(slug: string): Promise<BlogPostContent | null> {
  if (!isSlug(slug)) return null;
  if (!cmsConfigured()) {
    const posts = await loadLivePublishedPosts();
    return posts.find((post) => post.slug === slug) ?? null;
  }
  // Throw on a DB/read error so a blip cannot cache notFound(). A successful
  // query with no document still returns null and the route calls notFound().
  try {
    return await readPublishedCmsPostBySlug(slug);
  } catch (error) {
    if (isNextProductionBuild()) {
      console.error(`[cms] fetch failed (blog post ${slug})`, error);
      return null;
    }
    throw error;
  }
}

/** Latest draft of a post for /next/draft. Uncached; only reached in Draft Mode. */
export async function getDraftCmsBlogPost(slug: string): Promise<BlogPostContent | null> {
  if (!isSlug(slug) || !cmsConfigured()) return null;
  return withCMS(
    async () => findCmsPostBySlug(await getCMS(), slug, true),
    null,
    `draft blog post ${slug}`,
  );
}
