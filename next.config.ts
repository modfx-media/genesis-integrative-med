import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

/**
 * Legacy WordPress post URLs that ranked before the Payload migration. The
 * posts now live under /blog/<slug>/ with the same slug. Single-hop 301s.
 */
const LEGACY_POST_SLUGS = [
  "best-peptides-weight-loss",
  "need-to-know-about-laser-lipo",
  "healing-strategies-elbow-tendonitis",
  "lipotropic-injections-genesis",
  "best-chiropractor-near-me",
] as const;

const nextConfig: NextConfig = {
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  images: {
    qualities: [75, 90, 92, 95, 100],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "*.blob.vercel-storage.com" },
    ],
  },
  outputFileTracingExcludes: {
    "*": ["./public/images/**", "./public/**/*.mp4", "./public/**/*.webm"],
  },
  async redirects() {
    return LEGACY_POST_SLUGS.flatMap((slug) => [
      { source: `/${slug}/`, destination: `/blog/${slug}/`, statusCode: 301 },
      { source: `/${slug}`, destination: `/blog/${slug}/`, statusCode: 301 },
    ]);
  },
  serverExternalPackages: [
    "pg",
    "@payloadcms/db-vercel-postgres",
    "@neondatabase/serverless",
    "@vercel/postgres",
  ],
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
