import { priceSummary } from "@/lib/product-display";
import {
  PRODUCT_SORTS,
  type Category,
  type CategorySummary,
  type Product,
  type ProductList,
  type ProductSort,
} from "./types";

/*
 * Catalogue logic that doesn't depend on the CMS: sorting, related
 * products, category paths and paging. Pure, so lib/cms/index.ts stays a
 * thin layer of cached reads and every rule here is unit-tested.
 */

export const DEFAULT_SORT: ProductSort = "featured";

const sorts: ReadonlySet<string> = new Set(PRODUCT_SORTS);

/** A `?sort=` value, or "featured" for anything missing or unknown. */
export function parseSort(value: unknown): ProductSort {
  return typeof value === "string" && sorts.has(value)
    ? (value as ProductSort)
    : DEFAULT_SORT;
}

const byName = (a: Product, b: Product) =>
  a.name.localeCompare(b.name, "en-IN");

/** The lowest price you can pay, in paise, or null for price on request. */
function lowestPrice(product: Product): number | null {
  const summary = priceSummary(product);
  return summary.kind === "onRequest" ? null : summary.amount;
}

/** Compare nullable numbers, nulls always last whatever the direction. */
function nullsLast(
  a: number | null,
  b: number | null,
  direction: 1 | -1,
): number {
  if (a === null || b === null)
    return (a === null ? 1 : 0) - (b === null ? 1 : 0);
  return (a - b) * direction;
}

const timeOf = (iso: string | null) => (iso ? Date.parse(iso) : null);

const comparators: Record<ProductSort, (a: Product, b: Product) => number> = {
  featured: (a, b) => Number(b.featured) - Number(a.featured) || byName(a, b),
  "price-asc": (a, b) =>
    nullsLast(lowestPrice(a), lowestPrice(b), 1) || byName(a, b),
  "price-desc": (a, b) =>
    nullsLast(lowestPrice(a), lowestPrice(b), -1) || byName(a, b),
  newest: (a, b) =>
    nullsLast(timeOf(a.createdAt), timeOf(b.createdAt), -1) || byName(a, b),
};

/** A sorted copy. Ties fall back to the name, so the order is stable. */
export function sortProducts(
  products: readonly Product[],
  sort: ProductSort,
): Product[] {
  return products.toSorted(comparators[sort]);
}

/** One page of a list, with the total before paging. */
export function paginate(
  products: readonly Product[],
  { skip = 0, limit }: { skip?: number; limit?: number },
): ProductList {
  const start = Math.max(0, skip);
  return {
    items: products.slice(
      start,
      limit === undefined ? undefined : start + Math.max(0, limit),
    ),
    total: products.length,
  };
}

const pathKey = (path: readonly string[]) => path.join("/");

/**
 * Products to suggest beside `product`: others from its own category
 * first, then from the rest of its top-level category, in the order given.
 * Never the product itself, never anything sold out.
 */
export function pickRelatedProducts(
  product: Product,
  candidates: readonly Product[],
  limit: number,
): Product[] {
  const own = pathKey(product.category.path);
  const [top] = product.category.path;
  const eligible = candidates.filter(
    (p) => p.id !== product.id && p.availability !== "soldOut",
  );
  const sameCategory = eligible.filter((p) => pathKey(p.category.path) === own);
  const sameBranch = eligible.filter(
    (p) => pathKey(p.category.path) !== own && p.category.path[0] === top,
  );
  return [...sameCategory, ...sameBranch].slice(0, Math.max(0, limit));
}

/** The category at exactly this path, e.g. ["gifting", "gift-boxes"], or null. */
export function findCategoryByPath(
  categories: readonly Category[],
  path: readonly string[],
): Category | null {
  if (path.length === 0) return null;
  const key = pathKey(path);
  return categories.find((c) => pathKey(c.path) === key) ?? null;
}

/**
 * Every category from the top down to the one at `path`, for breadcrumbs:
 * ["gifting", "gift-boxes"] → [Gifting, Gift Boxes]. Null if any step
 * along the way doesn't exist.
 */
export function categoryTrail(
  categories: readonly Category[],
  path: readonly string[],
): CategorySummary[] | null {
  const trail: CategorySummary[] = [];
  for (let depth = 1; depth <= path.length; depth++) {
    const category = findCategoryByPath(categories, path.slice(0, depth));
    if (!category) return null;
    trail.push({
      name: category.name,
      slug: category.slug,
      path: [...category.path],
    });
  }
  return trail.length > 0 ? trail : null;
}
