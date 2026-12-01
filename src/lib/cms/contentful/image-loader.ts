"use client";

import type { ImageLoaderProps } from "next/image";

/**
 * next/image loader (wired in next.config.ts) for Contentful's Images API:
 * https://www.contentful.com/developers/docs/references/images-api/
 *
 * Contentful resizes and converts at its CDN, so Vercel's optimiser (and its
 * quota) is not used. Other URLs (local files) pass through untouched.
 *
 * Format: WebP. One URL per width means no content negotiation, so we pick the
 * format every target browser decodes (iOS 14+). AVIF is ~20% smaller but
 * needs iOS 16.4+; an `fm` already on the URL wins, so AVIF can be opted into.
 */

const CONTENTFUL_IMAGE_HOST = "images.ctfassets.net";
export const DEFAULT_IMAGE_QUALITY = 75;
/** The Images API rejects widths above this. */
const MAX_WIDTH = 4000;

export function contentfulImageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return src; // A relative path: a local file.
  }
  // SVGs are vectors: the API would rasterise them.
  if (url.hostname !== CONTENTFUL_IMAGE_HOST || url.pathname.endsWith(".svg")) {
    return src;
  }
  url.searchParams.set("w", String(Math.min(width, MAX_WIDTH)));
  url.searchParams.set("q", String(quality ?? DEFAULT_IMAGE_QUALITY));
  if (!url.searchParams.has("fm")) url.searchParams.set("fm", "webp");
  return url.href;
}

// next.config's `loaderFile` requires a default export.
export default contentfulImageLoader;
