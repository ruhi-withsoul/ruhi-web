import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/cms";
import { buildSitemap } from "@/lib/sitemap";

/**
 * /sitemap.xml. getSitemapEntries is 'use cache' and tagged, so a publish
 * in Contentful (webhook → /api/revalidate) refreshes it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(await getSitemapEntries());
}
