/**
 * Cache tags for CMS data. Every cached read is tagged; the revalidate route
 * maps a CMS change to the tags below. See README › Content updates.
 *
 * - `cms`            everything (assets and SEO are used everywhere)
 * - `site-settings`  getSiteSettings
 * - `page`           every page (sections, links, testimonials live inside pages)
 * - `products`       anything that lists products (grids, collections, slugs)
 * - `product`        every single-product read (variants and fillings live inside products)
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

/**
 * The tags each cached read in lib/cms carries, in one place so
 * tags.test.ts can check that every CMS change reaches every read that
 * shows it (a product publish → its page, every listing, related grids,
 * collections and the sitemap).
 */
export const READ_TAGS = {
  categories: [TAG.all, TAG.category],
  // Nav links can point at pages, categories and collections.
  siteSettings: [
    TAG.all,
    TAG.siteSettings,
    TAG.page,
    TAG.category,
    TAG.collection,
  ],
  page: (slug: string) => [
    TAG.all,
    TAG.page,
    pageTag(slug),
    TAG.category,
    TAG.collection,
  ],
  /** Every product listing: /shop, categories, grids, related products. */
  products: (collectionSlug?: string) => [
    TAG.all,
    TAG.products,
    TAG.category,
    TAG.collection,
    ...(collectionSlug ? [collectionTag(collectionSlug)] : []),
  ],
  product: (slug: string) => [
    TAG.all,
    TAG.product,
    productTag(slug),
    TAG.category,
    TAG.collection,
  ],
  collection: (slug: string) => [
    TAG.all,
    TAG.collection,
    collectionTag(slug),
    TAG.products,
    TAG.category,
  ],
  collections: [TAG.all, TAG.collection],
  productSlugs: [TAG.all, TAG.products],
  pageSlugs: [TAG.all, TAG.page],
  collectionSlugs: [TAG.all, TAG.collection],
  /** Everything with a URL. */
  sitemap: [TAG.all, TAG.page, TAG.products, TAG.category, TAG.collection],
} as const;
