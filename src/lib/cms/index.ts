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
  mapPage,
  mapProduct,
  mapProducts,
  mapSiteSettings,
} from "./contentful/mappers";
import { tagsForWebhook } from "./contentful/webhook";
import { TAG, collectionTag, entryTag, pageTag, productTag } from "./tags";
import type {
  Category,
  CategoryNode,
  Collection,
  Page,
  Product,
  ProductGridSection,
  ProductQuery,
  Section,
  SiteSettings,
} from "./types";

export type * from "./types";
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
  cacheTag(TAG.all, TAG.category);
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
  // Nav links can point at pages, categories and collections.
  cacheTag(TAG.all, TAG.siteSettings, TAG.page, TAG.category, TAG.collection);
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
  cacheTag(TAG.all, TAG.page, pageTag(slug), TAG.category, TAG.collection);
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
  return { ...section, products: await getProducts(gridQuery(section)) };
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
 * Products matching every given filter. With `collectionSlug`, products
 * keep the collection's order; otherwise they are sorted by name. Invalid
 * products are skipped (and logged), never thrown.
 */
export async function getProducts(
  query: ProductQuery = {},
): Promise<Product[]> {
  "use cache";
  cacheTag(TAG.all, TAG.products, TAG.category, TAG.collection);
  if (query.collectionSlug) cacheTag(collectionTag(query.collectionSlug));
  cacheLife(CACHE_PROFILE);

  const categories = await getCategories();
  let categoryIds: string[] | undefined;
  if (query.categorySlug) {
    const category = categories.find((c) => c.slug === query.categorySlug);
    if (!category) return [];
    categoryIds = query.includeDescendants
      ? descendantIds(category.id, categories)
      : [category.id];
  }

  let products: Product[];
  if (query.collectionSlug) {
    const collection = await getCollectionBySlug(query.collectionSlug);
    products = collection?.products ?? [];
    if (categoryIds) {
      const ids = new Set(categoryIds);
      const slugs = new Set(
        categories.filter((c) => ids.has(c.id)).map((c) => c.slug),
      );
      products = products.filter((p) => slugs.has(p.category.slug));
    }
    if (query.featured) products = products.filter((p) => p.featured);
  } else {
    const response = await fetchEntries({
      content_type: CONTENT_TYPE.product,
      order: "fields.name",
      limit: Math.min(query.limit ?? MAX_LIMIT, MAX_LIMIT),
      // product → category / images / variants / collections / seo → ogImage
      include: 2,
      ...(query.featured && { "fields.featured": true }),
      ...(categoryIds && {
        "fields.category.sys.id[in]": categoryIds.join(","),
      }),
    });
    products = mapProducts(
      response.items,
      createMapContext(response, categories),
    );
  }
  return query.limit === undefined ? products : products.slice(0, query.limit);
}

/** One product by slug, or null if unpublished, missing or invalid. */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag(
    TAG.all,
    TAG.product,
    productTag(slug),
    TAG.category,
    TAG.collection,
  );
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
  const key = path.join("/");
  const categories = await getCategories();
  return categories.find((c) => c.path.join("/") === key) ?? null;
}

/** A collection with its products in the editor's order, or null. */
export async function getCollectionBySlug(
  slug: string,
): Promise<Collection | null> {
  "use cache";
  cacheTag(
    TAG.all,
    TAG.collection,
    collectionTag(slug),
    TAG.products,
    TAG.category,
  );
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
  cacheTag(TAG.all, TAG.products);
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
  cacheTag(TAG.all, TAG.page);
  cacheLife(CACHE_PROFILE);
  return slugsOf(CONTENT_TYPE.page);
}

/** Slugs of every published collection. */
export async function getAllCollectionSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(TAG.all, TAG.collection);
  cacheLife(CACHE_PROFILE);
  return slugsOf(CONTENT_TYPE.collection);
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
