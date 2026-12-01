/**
 * Cache tags for CMS data. Every cached read is tagged; the revalidate route
 * maps a CMS change to the tags below. See README › Content updates.
 *
 * - `cms`            everything (assets and SEO are used everywhere)
 * - `site-settings`  getSiteSettings
 * - `page`           every page (sections, links, testimonials live inside pages)
 * - `products`       anything that lists products (grids, collections, slugs)
 * - `product`        every single-product read (variants live inside products)
 * - `category`       the category tree, and every product read (paths)
 * - `collection`     every read that shows a collection's title or card
 * - `<type>:<slug>`  one page, product or collection by slug
 * - `entry:<id>`     the entry itself (covers unpublish and slug changes)
 */
export const TAG = {
  all: "cms",
  siteSettings: "site-settings",
  page: "page",
  products: "products",
  product: "product",
  category: "category",
  collection: "collection",
} as const;

export const pageTag = (slug: string) => `page:${slug}`;
export const productTag = (slug: string) => `product:${slug}`;
export const collectionTag = (slug: string) => `collection:${slug}`;
export const entryTag = (id: string) => `entry:${id}`;
