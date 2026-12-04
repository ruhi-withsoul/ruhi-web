import type { CategorySummary, CollectionSummary } from "@/lib/cms";
import { routes } from "@/lib/routes";

export type Crumb = { name: string; href: string };

/**
 * Home › Shop › each category on the trail › (optionally) the current
 * item, e.g. a product. The last crumb is the current page.
 */
export function shopCrumbs(
  trail: readonly CategorySummary[],
  current?: Crumb,
): Crumb[] {
  return [
    { name: "Home", href: routes.home },
    { name: "Shop", href: routes.shop },
    ...trail.map((c) => ({ name: c.name, href: routes.category(c.path) })),
    ...(current ? [current] : []),
  ];
}

/** Home › Collections › this collection (the current page). */
export function collectionCrumbs(
  collection: Pick<CollectionSummary, "title" | "slug">,
): Crumb[] {
  return [
    { name: "Home", href: routes.home },
    { name: "Collections", href: routes.collections },
    { name: collection.title, href: routes.collection(collection.slug) },
  ];
}
