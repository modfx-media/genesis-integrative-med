import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from "payload";

import { CMS_TAG, cmsCollectionTag, cmsGlobalTag } from "./cache";
import { normalizeCmsPath, toPublicPath } from "./urls";

function publicPathOf(doc: unknown): string | null {
  if (!doc || typeof doc !== "object") return null;
  const path = (doc as { path?: unknown }).path;
  if (typeof path !== "string") return null;
  const normalized = normalizeCmsPath(path);
  return normalized ? toPublicPath(normalized) : null;
}

function withAndWithoutTrailingSlash(publicPath: string): string[] {
  const bare = publicPath.replace(/\/+$/, "") || "/";
  return publicPath === bare ? [publicPath] : [publicPath, bare];
}

function skipsRevalidation(context: unknown): boolean {
  return Boolean(
    context && typeof context === "object" && (context as Record<string, unknown>).disableRevalidate,
  );
}

async function revalidateCollection(collection: string, paths: (string | null)[]): Promise<void> {
  try {
    const { revalidatePath, revalidateTag } = await import("next/cache");
    revalidateTag(CMS_TAG, "max");
    revalidateTag(cmsCollectionTag(collection), "max");
    const unique = new Set(
      paths.filter((p): p is string => p !== null).flatMap(withAndWithoutTrailingSlash),
    );
    for (const path of unique) revalidatePath(path);
  } catch (error) {
    console.error(`[cms] ${collection} revalidate failed`, error);
  }
}

export function revalidateCmsAfterChange(collection: string): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, context }) => {
    if (skipsRevalidation(context)) return;
    await revalidateCollection(collection, [publicPathOf(doc), publicPathOf(previousDoc)]);
  };
}

export function revalidateCmsAfterDelete(collection: string): CollectionAfterDeleteHook {
  return async ({ doc, context }) => {
    if (skipsRevalidation(context)) return;
    await revalidateCollection(collection, [publicPathOf(doc)]);
  };
}

export function revalidateCmsAfterGlobalChange(slug: string): GlobalAfterChangeHook {
  return async ({ context }) => {
    if (skipsRevalidation(context)) return;
    try {
      const { revalidatePath, revalidateTag } = await import("next/cache");
      revalidateTag(CMS_TAG, "max");
      revalidateTag(cmsGlobalTag(slug), "max");
      revalidatePath("/", "layout");
    } catch (error) {
      console.error(`[cms] global ${slug} revalidate failed`, error);
    }
  };
}
