import type { ReactNode } from "react";

import { canReplaceDesignedPage } from "./designed-page";
import { queryRoutedContentByPath } from "./queries";
import { RenderRoutedContent } from "./RenderRoutedContent";

/**
 * Overlays the published CMS document for `path` onto the designed page.
 * Reads only cached published content; draft previews render at /next/draft.
 */
export async function CMSRoute({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  const routed = await queryRoutedContentByPath(path);
  if (!routed || !canReplaceDesignedPage(routed)) return children;
  return (
    <RenderRoutedContent
      collection={routed.collection}
      doc={routed.doc}
      fallback={children}
    />
  );
}
