import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { routes } from "@/lib/routes";
import { getClient, previewClient, type EntryQuery } from "./contentful/client";
import { CONTENT_TYPE } from "./contentful/content-types";
import {
  buildCategoryTree,
  createMapContext,
  descendantIds,
  mapCategories,
  mapCollection,
  mapCollectionCard,
  mapPage,
  mapProduct,
  mapProducts,
  mapSiteSettings,
} from "./contentful/mappers";
import { createResolver } from "./contentful/resolve";
import { contentfulImageUrl } from "./contentful/image-url";
import { tagsForWebhook } from "./contentful/webhook";
import {
  DEFAULT_SORT,
  categoryTrail,
  findCategoryByPath,
  paginate,
  pickRelatedProducts,
  sortProducts,
} from "./catalogue";
import { READ_TAGS, entryTag } from "./tags";
import type {
  Category,
  CategoryNode,
  CategorySummary,
  Collection,
  CollectionCard,
  Image,
  Page,
  Product,
  ProductGridSection,
  ProductList,
  ProductQuery,
  Section,
  SiteSettings,
} from "./types";

export type * from "./types";
export { PRODUCT_SORTS } from "./types";
export { DEFAULT_SORT, parseSort, sortProducts } from "./catalogue";
export { tagsForWebhook };

/*
 * Public CMS API. Routes and components import from "@/lib/cms" only.
 *
 * API budget (Contentful Free plan caps monthly calls): every function is
 * cached with `'use cache'` and tagged, so Contentful is called once per
 * cache entry until a webhook revalidates it. Each read is one request
 * with `include` depth set to fetch linked entries and images in the same
 * response; nothing fetches per card. In draft mode caches are bypassed and
 * the Preview API is used (see contentful/client.ts).
 */

/** Contentful's maximum page size. The catalogue is far smaller. */
const MAX_LIMIT = 1000;

/** Fallback lifetime if a webhook is missed: refresh daily, expire weekly. */
const CACHE_PROFILE = "days";

async function fetchEntries(query: EntryQuery) {
  const client = await getClient();
  return client.getEntries(query);
}

/** Every published category, with computed paths. Cached. */
async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(...READ_TAGS.categories);
  cacheLife(CACHE_PROFILE);
  const response = await fetchEntries({
    content_type: CONTENT_TYPE.category,
    limit: MAX_LIMIT,
    include: 1,
  });
  return mapCategories(response);
}

async function loadSiteSettings(): Promise<SiteSettings | null> {
  "use cache";
  cacheTag(...READ_TAGS.siteSettings);
  cacheLife(CACHE_PROFILE);
  const [response, categories] = await Promise.all([
    fetchEntries({
      content_type: CONTENT_TYPE.siteSettings,
      limit: 1,
      // settings → navLinks → link target / defaultSeo → ogImage
      include: 3,
    }),
    getCategories(),
  ]);
  const [entry] = response.items;
  if (!entry) return null;
  return mapSiteSettings(entry, createMapContext(response, categories));
}

/**
 * Site-wide settings: tagline, WhatsApp number, delivery note, navigation,
 * footer links and default SEO. Null if the settings entry is missing or
 * invalid (logged). Deduplicated per request (layout, metadata and
 * not-found all ask) on top of the 'use cache' entry.
 */
export const getSiteSettings = cache(loadSiteSettings);

/**
 * A page by slug ("home" is the page served at "/"), with its sections in
 * order. Product grids are filled with one cached product query each.
 * Null if there is no published, valid page with that slug.
 */
export async function getPage(slug: string): Promise<Page | null> {
  "use cache";
  cacheTag(...READ_TAGS.page(slug));
  cacheLife(CACHE_PROFILE);
  const [response, categories] = await Promise.all([
    fetchEntries({
      content_type: CONTENT_TYPE.page,
      "fields.slug": slug,
      limit: 1,
      // page → section → link / collection / testimonial → link target / image
      include: 3,
    }),
    getCategories(),
  ]);
  const [entry] = response.items;
  if (!entry) return null;
  cacheTag(entryTag(entry.sys.id));
  const page = mapPage(entry, createMapContext(response, categories));
  if (!page) return null;
  return { ...page, sections: await Promise.all(page.sections.map(fillGrid)) };
}

async function fillGrid(section: Section): Promise<Section> {
  if (section.type !== "productGrid") return section;
  const { items } = await getProducts(gridQuery(section));
  return { ...section, products: items };
}

function gridQuery({ source, limit }: ProductGridSection): ProductQuery {
  switch (source.kind) {
    case "featured":
      return { featured: true, limit };
    case "category":
      return { categorySlug: source.slug, includeDescendants: true, limit };
    case "collection":
      return { collectionSlug: source.slug, limit };
  }
}

/**
 * Products matching every given filter, sorted (default "featured"; a
 * collection without `sort` keeps the editor's order), then paged with
 * `skip`/`limit`. `total` counts every match. Sorting happens here, not in
 * Contentful: the catalogue is small, it is one request either way, and
 * "lowest option price, price on request last" isn't a CDA query. Invalid
 * products are skipped (and logged), never thrown.
 */
export async function getProducts(
  query: ProductQuery = {},
): Promise<ProductList> {
  "use cache";
  cacheTag(...READ_TAGS.products(query.collectionSlug));
  cacheLife(CACHE_PROFILE);
  const matches = await findProducts(query);
  const keepOrder = query.collectionSlug !== undefined && !query.sort;
  const sorted = keepOrder
    ? matches
    : sortProducts(matches, query.sort ?? DEFAULT_SORT);
  return paginate(sorted, query);
}

/** Every product matching the filters in `query`, unsorted and unpaged. */
async function findProducts(query: ProductQuery): Promise<Product[]> {
  const categories = await getCategories();
  let categoryIds: string[] | undefined;
  if (query.categoryPath || query.categorySlug) {
    const category = query.categoryPath
      ? findCategoryByPath(categories, query.categoryPath)
      : categories.find((c) => c.slug === query.categorySlug);
    if (!category) return [];
    categoryIds = query.includeDescendants
      ? descendantIds(category.id, categories)
      : [category.id];
  }

  if (query.collectionSlug) {
    const collection = await getCollectionBySlug(query.collectionSlug);
    let products = collection?.products ?? [];
    if (categoryIds) {
      const ids = new Set(categoryIds);
      const paths = new Set(
        categories.filter((c) => ids.has(c.id)).map((c) => c.path.join("/")),
      );
      products = products.filter((p) => paths.has(p.category.path.join("/")));
    }
    return query.featured ? products.filter((p) => p.featured) : products;
  }

  const response = await fetchEntries({
    content_type: CONTENT_TYPE.product,
    order: "fields.name",
    limit: MAX_LIMIT,
    // product → category / images / variants / collections / seo → ogImage
    include: 2,
    ...(query.featured && { "fields.featured": true }),
    ...(categoryIds && {
      "fields.category.sys.id[in]": categoryIds.join(","),
    }),
  });
  return mapProducts(response.items, createMapContext(response, categories));
}

/**
 * Up to `limit` products to suggest beside `product`: its own category
 * first, then the rest of its top-level category. Never the product
 * itself or anything sold out. One cached listing read.
 */
export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  const top = product.category.path.slice(0, 1);
  const { items } = await getProducts({
    categoryPath: top,
    includeDescendants: true,
  });
  return pickRelatedProducts(product, items, limit);
}

/** One product by slug, or null if unpublished, missing or invalid. */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag(...READ_TAGS.product(slug));
  cacheLife(CACHE_PROFILE);
  const [response, categories] = await Promise.all([
    fetchEntries({
      content_type: CONTENT_TYPE.product,
      "fields.slug": slug,
      limit: 1,
      include: 2,
    }),
    getCategories(),
  ]);
  const [entry] = response.items;
  if (!entry) return null;
  cacheTag(entryTag(entry.sys.id));
  return mapProduct(entry, createMapContext(response, categories));
}

/** Most products one checkout read asks for; the bag holds fewer. */
const MAX_IDS = 100;

/**
 * Products by ID, read fresh (not cached), for pricing the bag and placing
 * an order: a price must never come from a stale cache. One request for
 * every ID, so a bag of any size is one API call. Missing, unpublished and
 * invalid products are left out; the caller treats them as removed.
 */
export async function getProductsByIds(
  ids: readonly string[],
): Promise<Product[]> {
  const unique = [...new Set(ids)].slice(0, MAX_IDS);
  if (unique.length === 0) return [];
  const [response, categories] = await Promise.all([
    fetchEntries({
      content_type: CONTENT_TYPE.product,
      "sys.id[in]": unique.join(","),
      limit: unique.length,
      include: 2,
    }),
    // The category tree is cached; it only names paths.
    getCategories(),
  ]);
  return mapProducts(response.items, createMapContext(response, categories));
}

/** All categories as a tree, siblings sorted by their order, then name. */
export async function getCategoryTree(): Promise<CategoryNode[]> {
  return buildCategoryTree(await getCategories());
}

/** One category by slug (with its parent and path), or null. */
export async function getCategoryBySlug(
  slug: string,
): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

/** One category by its full path, e.g. ["gifting", "gift-boxes"], or null. */
export async function getCategoryByPath(
  path: readonly string[],
): Promise<Category | null> {
  return findCategoryByPath(await getCategories(), path);
}

/**
 * The categories from the top down to `path`, for breadcrumbs:
 * ["gifting", "gift-boxes"] → [Gifting, Gift Boxes]. Null if the path
 * doesn't exist.
 */
export async function getCategoryTrail(
  path: readonly string[],
): Promise<CategorySummary[] | null> {
  return categoryTrail(await getCategories(), path);
}

/** Every collection as a card (title, line, image), by title. */
export async function getCollections(): Promise<CollectionCard[]> {
  "use cache";
  cacheTag(...READ_TAGS.collections);
  cacheLife(CACHE_PROFILE);
  const [response, categories] = await Promise.all([
    fetchEntries({
      content_type: CONTENT_TYPE.collection,
      // Leave out the product links: cards don't need them.
      select:
        "sys,fields.title,fields.slug,fields.description,fields.heroImage",
      limit: MAX_LIMIT,
      include: 1,
    }),
    getCategories(),
  ]);
  const ctx = createMapContext(response, categories);
  return response.items
    .map((entry) => mapCollectionCard(entry, ctx))
    .filter((card): card is CollectionCard => card !== null)
    .toSorted((a, b) => a.title.localeCompare(b.title, "en-IN"));
}

/** A collection with its products in the editor's order, or null. */
export async function getCollectionBySlug(
  slug: string,
): Promise<Collection | null> {
  "use cache";
  cacheTag(...READ_TAGS.collection(slug));
  cacheLife(CACHE_PROFILE);
  const [response, categories] = await Promise.all([
    fetchEntries({
      content_type: CONTENT_TYPE.collection,
      "fields.slug": slug,
      limit: 1,
      // collection → product → images / category / variants / seo → ogImage
      include: 3,
    }),
    getCategories(),
  ]);
  const [entry] = response.items;
  if (!entry) return null;
  cacheTag(entryTag(entry.sys.id));
  return mapCollection(entry, createMapContext(response, categories));
}

/** Fetch only `fields.slug` for one content type: a small response. */
async function slugsOf(contentType: string): Promise<string[]> {
  const response = await fetchEntries({
    content_type: contentType,
    select: "sys,fields.slug",
    limit: MAX_LIMIT,
  });
  return response.items
    .map((item) => item.fields.slug)
    .filter((slug): slug is string => typeof slug === "string");
}

/**
 * Slugs of every published product (for generateStaticParams). May include
 * a product that later fails validation; its page then 404s.
 */
export async function getAllProductSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(...READ_TAGS.productSlugs);
  cacheLife(CACHE_PROFILE);
  return slugsOf(CONTENT_TYPE.product);
}

/** Every category path, e.g. [["gifting"], ["gifting", "gift-boxes"]]. */
export async function getAllCategoryPaths(): Promise<string[][]> {
  const categories = await getCategories();
  return categories.map((c) => c.path);
}

/** Slugs of every published page, including "home". */
export async function getAllPageSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(...READ_TAGS.pageSlugs);
  cacheLife(CACHE_PROFILE);
  return slugsOf(CONTENT_TYPE.page);
}

/** Slugs of every published collection. */
export async function getAllCollectionSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(...READ_TAGS.collectionSlugs);
  cacheLife(CACHE_PROFILE);
  return slugsOf(CONTENT_TYPE.collection);
}

/** A URL-owning entry and when it last changed (ISO 8601, or null). */
export type Dated<T> = T & { updatedAt: string | null };

export type SitemapEntries = {
  pages: Dated<{ slug: string }>[];
  categories: Dated<{ path: string[] }>[];
  collections: Dated<{ slug: string }>[];
  products: Dated<{ slug: string }>[];
};

/**
 * Slugs and last-changed dates of entries with an SEO link, leaving out
 * any marked noindex. One small request (SEO entries come as includes).
 */
async function indexableSlugs(
  contentType: string,
): Promise<Dated<{ slug: string }>[]> {
  const response = await fetchEntries({
    content_type: contentType,
    select: "sys,fields.slug,fields.seo",
    limit: MAX_LIMIT,
    include: 1,
  });
  const resolve = createResolver(response);
  return response.items.flatMap((item) => {
    const { slug, seo } = item.fields;
    if (typeof slug !== "string") return [];
    if (resolve.entry(seo)?.fields.noindex === true) return [];
    return [{ slug, updatedAt: item.sys.updatedAt ?? null }];
  });
}

/**
 * Everything that has its own URL, with last-changed dates, for
 * sitemap.xml. Pages, collections and products marked noindex are left
 * out; products that fail validation too (their pages 404).
 */
export async function getSitemapEntries(): Promise<SitemapEntries> {
  "use cache";
  cacheTag(...READ_TAGS.sitemap);
  cacheLife(CACHE_PROFILE);
  const [pages, collections, categories, products] = await Promise.all([
    indexableSlugs(CONTENT_TYPE.page),
    indexableSlugs(CONTENT_TYPE.collection),
    getCategories(),
    getProducts(),
  ]);
  return {
    pages,
    collections,
    categories: categories.map(({ path, updatedAt }) => ({ path, updatedAt })),
    products: products.items
      .filter((p) => !p.seo?.noindex)
      .map(({ slug, updatedAt }) => ({ slug, updatedAt })),
  };
}

/**
 * A JPEG of a CMS image at `width` pixels, for places that can't decode
 * WebP (share images). Local paths (fixture images) come back unchanged.
 */
export function jpegImageUrl(image: Image, width: number): string {
  return contentfulImageUrl({
    src: image.url,
    width,
    quality: 80,
    format: "jpg",
    force: true,
  });
}

/** Content types that have their own URL, for draft-mode previews. */
export const PREVIEWABLE_TYPES = [
  "page",
  "product",
  "category",
  "collection",
] as const;
export type PreviewableType = (typeof PREVIEWABLE_TYPES)[number];

/**
 * The site path for a draft or published entry, checked against the
 * Preview API (uncached), or null if no such entry exists. Used by the
 * draft-mode route so it only ever redirects to real pages on this site.
 */
export async function resolvePreviewPath(
  type: PreviewableType,
  slug: string,
): Promise<string | null> {
  const client = previewClient();
  if (type === "category") {
    const response = await client.getEntries({
      content_type: CONTENT_TYPE.category,
      limit: MAX_LIMIT,
    });
    const category = mapCategories(response).find((c) => c.slug === slug);
    return category ? routes.category(category.path) : null;
  }
  const response = await client.getEntries({
    content_type: CONTENT_TYPE[type],
    "fields.slug": slug,
    select: "sys,fields.slug",
    limit: 1,
  });
  if (response.items.length === 0) return null;
  const path = {
    page: routes.page,
    product: routes.product,
    collection: routes.collection,
  };
  return path[type](slug);
}
