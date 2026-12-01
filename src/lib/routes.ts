/**
 * The site's URL scheme, in one place. CMS links, the draft-mode redirect and
 * (from Phase 3) the route folders all follow these.
 */

/** The page slug that is served at "/". */
export const HOME_SLUG = "home";

export const routes = {
  home: "/",
  shop: "/shop",
  collections: "/collections",
  /** A CMS page: "home" → "/", anything else → "/<slug>". */
  page: (slug: string) => (slug === HOME_SLUG ? "/" : `/${slug}`),
  product: (slug: string) => `/products/${slug}`,
  /** A category by its full path, e.g. ["gifting", "gift-boxes"] → "/shop/gifting/gift-boxes". */
  category: (path: readonly string[]) => `/shop/${path.join("/")}`,
  collection: (slug: string) => `/collections/${slug}`,
} as const;
