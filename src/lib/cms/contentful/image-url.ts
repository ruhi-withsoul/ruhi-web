/**
 * Contentful Images API URLs:
 * https://www.contentful.com/developers/docs/references/images-api/
 * Shared by the next/image loader (browser) and share images (server).
 */

import { CMS_HOSTS } from "@/config/cms-hosts";

const CONTENTFUL_IMAGE_HOST = CMS_HOSTS.images;
export const DEFAULT_IMAGE_QUALITY = 75;
/** The Images API rejects widths above this. */
const MAX_WIDTH = 4000;

export type ImageFormat = "webp" | "avif" | "jpg" | "png";

/**
 * `src` resized to `width` in `format`. An `fm` already on the URL wins
 * unless `force` is set. Other URLs (local files) and SVGs pass through.
 */
export function contentfulImageUrl({
  src,
  width,
  quality = DEFAULT_IMAGE_QUALITY,
  format = "webp",
  force = false,
}: {
  src: string;
  width: number;
  quality?: number;
  format?: ImageFormat;
  force?: boolean;
}): string {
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
  url.searchParams.set("q", String(quality));
  if (force || !url.searchParams.has("fm")) url.searchParams.set("fm", format);
  return url.href;
}
