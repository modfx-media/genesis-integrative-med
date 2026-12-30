import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";

import BlogPostTemplate from "@/app/components/blog/BlogPostTemplate";
import { BLOG_POST_BODIES } from "@/app/lib/blog-post-bodies";
import { getBlogPost } from "@/app/lib/blog-post-content";
import { getDraftCmsBlogPost } from "@/lib/cms/blog-posts";
import { canReplaceDesignedPage } from "@/lib/cms/designed-page";
import { draftOffHref } from "@/lib/cms/draft";
import { LivePreviewListener } from "@/lib/cms/LivePreviewListener";
import { queryDraftRoutedContentByPath } from "@/lib/cms/queries";
import { RenderRoutedContent } from "@/lib/cms/RenderRoutedContent";
import { normalizeCmsPath, toPublicPath } from "@/lib/cms/urls";

type PageProps = {
  params: Promise<{ path?: string[] }>;
};

const BLOG_PREFIX = "/blog/";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Draft preview for editors. Public URLs are rewritten here by the middleware
 * while the Draft Mode cookie is set. Anything without a draft to show
 * redirects to the public URL with `?cms_draft=off`.
 */
export default async function DraftPreviewPage({ params }: PageProps) {
  const { path } = await params;
  const cmsPath = normalizeCmsPath(`/${(path ?? []).join("/")}`);
  if (!cmsPath) notFound();
  const publicPath = toPublicPath(cmsPath);

  const draft = await draftMode();
  if (!draft.isEnabled) redirect(draftOffHref(publicPath));

  const routed = await queryDraftRoutedContentByPath(cmsPath);
  if (routed && canReplaceDesignedPage(routed)) {
    return (
      <>
        <LivePreviewListener />
        <RenderRoutedContent collection={routed.collection} doc={routed.doc} fallback={null} />
      </>
    );
  }

  if (cmsPath.startsWith(BLOG_PREFIX)) {
    const slug = cmsPath.slice(BLOG_PREFIX.length);
    const compiled = getBlogPost(slug) ?? BLOG_POST_BODIES[slug];
    const post = compiled ? null : await getDraftCmsBlogPost(slug);
    if (post) {
      return (
        <>
          <LivePreviewListener />
          <BlogPostTemplate post={post} />
        </>
      );
    }
  }

  redirect(draftOffHref(publicPath));
}
