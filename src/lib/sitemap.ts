import type { MetadataRoute } from "next";
import type { SitemapEntries } from "@/lib/cms";
import { absoluteUrl } from "@/lib/absolute-url";
import { HOME_SLUG, routes } from "@/lib/routes";

type Dated = { updatedAt: string | null };

/** The latest of some ISO dates, or null. */
function latest(items: readonly Dated[]): string | null {
  return items.reduce<string | null>(
    (max, { updatedAt }) =>
      updatedAt && (!max || updatedAt > max) ? updatedAt : max,
    null,
  );
}

/**
 * sitemap.xml entries: home, CMS pages, /shop, categories, /collections,
 * collections, products and the enquiry page, each with lastModified from the CMS. Listing
 * pages take the latest date of what they list.
 */
export function buildSitemap(
  { pages, categories, collections, products }: SitemapEntries,
  siteUrl?: string,
): MetadataRoute.Sitemap {
  const entry = (path: string, updatedAt: string | null) => ({
    url: absoluteUrl(path, siteUrl),
    ...(updatedAt && { lastModified: updatedAt }),
  });
  const home = pages.find((p) => p.slug === HOME_SLUG);

  return [
    entry(routes.home, home?.updatedAt ?? null),
    ...pages
      .filter((p) => p.slug !== HOME_SLUG)
      .map((p) => entry(routes.page(p.slug), p.updatedAt)),
    entry(routes.shop, latest(products)),
    ...categories.map((c) => entry(routes.category(c.path), c.updatedAt)),
    entry(routes.collections, latest(collections)),
    ...collections.map((c) => entry(routes.collection(c.slug), c.updatedAt)),
    ...products.map((p) => entry(routes.product(p.slug), p.updatedAt)),
    // Not in the CMS: no date to give.
    entry(routes.enquire, null),
  ];
}
