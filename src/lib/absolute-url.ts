import { siteConfig } from "@/config/site";

/**
 * An absolute URL on this site for a path ("/products/x"), for places that
 * leave the site: WhatsApp messages, JSON-LD, the sitemap. Absolute URLs
 * (e.g. Contentful images) pass through unchanged.
 */
export function absoluteUrl(pathOrUrl: string, base = siteConfig.url): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base.replace(/\/+$/, "")}${path}`;
}
