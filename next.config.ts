import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

import { buildLegacyRedirects } from "./lib/legacy-redirects";

type ImageRemotePattern = {
  protocol: "https";
  hostname: string;
  pathname?: "/**";
};

/** Public site hosts kept even when the build env is unset or points at localhost. */
const FALLBACK_SITE_HOSTS = [
  "genesisintegrativemed.com",
  "www.genesisintegrativemed.com",
] as const;

/**
 * Confirmed from this repo's Vercel deployments (project genesis-integrative-med,
 * team modfxmediateam). Production alias responds at genesis-integrative-med.vercel.app.
 * Previews look like genesis-integrative-med-git-<branch>-modfxmediateam.vercel.app.
 * A bare *.vercel.app wildcard is intentionally not included.
 */
const VERCEL_IMAGE_HOSTS = [
  "genesis-integrative-med.vercel.app",
  "genesis-integrative-med-*-modfxmediateam.vercel.app",
] as const;

const BLOB_IMAGE_HOST = "*.public.blob.vercel-storage.com";

function isLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.+$/, "");
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "[::1]" ||
    host.endsWith(".localhost")
  );
}

/** Apex + www from NEXT_PUBLIC_SERVER_URL / NEXT_PUBLIC_SITE_URL. Local hosts are skipped. */
function hostnamesFromPublicUrl(raw: string | undefined): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  try {
    const withProtocol = trimmed.includes("://") ? trimmed : `https://${trimmed}`;
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") return [];
    const hostname = url.hostname.toLowerCase().replace(/\.+$/, "");
    if (!hostname || isLocalHostname(hostname)) return [];

    const hosts = [hostname];
    if (hostname.startsWith("www.")) {
      const apex = hostname.slice(4);
      if (apex && !isLocalHostname(apex)) hosts.push(apex);
    } else if (hostname.split(".").length === 2) {
      hosts.push(`www.${hostname}`);
    }
    return hosts;
  } catch {
    return [];
  }
}

function payloadMediaRemotePatterns(): ImageRemotePattern[] {
  const hostnames: string[] = [];
  for (const raw of [
    process.env.NEXT_PUBLIC_SERVER_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
  ]) {
    hostnames.push(...hostnamesFromPublicUrl(raw));
  }
  hostnames.push(...FALLBACK_SITE_HOSTS, BLOB_IMAGE_HOST, ...VERCEL_IMAGE_HOSTS);
  return hostnames.map((hostname) => ({
    protocol: "https",
    hostname,
    pathname: "/**",
  }));
}

function dedupeImageRemotePatterns<T extends { hostname?: string }>(patterns: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const pattern of patterns) {
    const hostname = pattern.hostname;
    if (!hostname || seen.has(hostname)) continue;
    seen.add(hostname);
    unique.push(pattern);
  }
  return unique;
}

const nextConfig: NextConfig = {
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  images: {
    qualities: [75, 90, 92, 95, 100],
    remotePatterns: dedupeImageRemotePatterns([
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "*.blob.vercel-storage.com" },
      ...payloadMediaRemotePatterns(),
    ]),
  },
  outputFileTracingExcludes: {
    "*": ["./public/images/**", "./public/**/*.mp4", "./public/**/*.webm"],
  },
  // Sources and destinations live in lib/legacy-redirects.ts.
  async redirects() {
    return buildLegacyRedirects();
  },

  serverExternalPackages: [
    "pg",
    "@payloadcms/db-vercel-postgres",
    "@neondatabase/serverless",
    "@vercel/postgres",
  ],
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
