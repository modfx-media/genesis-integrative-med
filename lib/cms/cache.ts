import { unstable_cache } from "next/cache";

export const CMS_TAG = "cms";
export const CMS_REVALIDATE_SECONDS = 3600;

export function cmsCollectionTag(collection: string): string {
  return `cms:${collection}`;
}

export function cmsGlobalTag(slug: string): string {
  return `cms:global:${slug}`;
}

function toPlain<T>(value: T): T {
  if (value === undefined) return value;
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Cross-request cache for a public Payload read, tagged `cms` plus the given
 * tags. Errors propagate and are not cached. Callers that need a designed
 * fallback must catch outside this cache and serve it uncached (`withCMS`).
 * Results are JSON-normalised so a cache miss and a cache hit return the same
 * shape (Dates become strings).
 */
export function cachedCmsRead<Args extends unknown[], R>(
  keyPart: string,
  read: (...args: Args) => Promise<R>,
  tags: string[] = [],
): (...args: Args) => Promise<R> {
  return unstable_cache(
    async (...args: Args) => toPlain(await read(...args)),
    [keyPart],
    { tags: [CMS_TAG, ...tags], revalidate: CMS_REVALIDATE_SECONDS },
  );
}
