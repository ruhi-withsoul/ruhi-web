"use client";

import type { ImageLoaderProps } from "next/image";
import { contentfulImageUrl } from "./image-url";

export { DEFAULT_IMAGE_QUALITY } from "./image-url";

/**
 * next/image loader (wired in next.config.ts) for Contentful's Images API.
 * Contentful resizes and converts at its CDN, so Vercel's optimiser (and its
 * quota) is not used. Other URLs (local files) pass through untouched.
 *
 * Format: WebP. One URL per width means no content negotiation, so we pick the
 * format every target browser decodes (iOS 14+). AVIF is ~20% smaller but
 * needs iOS 16.4+; an `fm` already on the URL wins, so AVIF can be opted into.
 */
export function contentfulImageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  return contentfulImageUrl({ src, width, quality });
}

// next.config's `loaderFile` requires a default export.
export default contentfulImageLoader;
