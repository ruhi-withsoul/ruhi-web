import type { Link, LinkTarget } from "@/lib/cms";

/**
 * The site's URL scheme, in one place. Every link in the app is built here:
 * entities through `hrefFor`, CMS link entries through `resolveLink`. The
 * route folders in src/app follow the same shapes.
 */

/** The page slug that is served at "/". */
export const HOME_SLUG = "home";

export const routes = {
  home: "/",
  shop: "/shop",
  collections: "/collections",
  checkout: "/checkout",
  checkoutSent: "/checkout/sent",
  /** A CMS page: "home" → "/", anything else → "/<slug>". */
  page: (slug: string) => (slug === HOME_SLUG ? "/" : `/${slug}`),
  product: (slug: string) => `/products/${slug}`,
  /** A category by its full path, e.g. ["gifting", "gift-boxes"] → "/shop/gifting/gift-boxes". */
  category: (path: readonly string[]) => `/shop/${path.join("/")}`,
  collection: (slug: string) => `/collections/${slug}`,
} as const;

/** Anything on this site with its own URL. */
export type Routable = Exclude<LinkTarget, { kind: "url" }>;

/** The site path for a page, category, collection or product. */
export function hrefFor(target: Routable): string {
  switch (target.kind) {
    case "page":
      return routes.page(target.slug);
    case "category":
      return routes.category(target.path);
    case "collection":
      return routes.collection(target.slug);
    case "product":
      return routes.product(target.slug);
  }
}

/** A link ready to render. */
export type ResolvedLink = {
  label: string;
  href: string;
  /** Off-site (https, mailto, tel): rendered as a plain <a>, not next/link. */
  external: boolean;
};

/** Turn a CMS link entry into something a component can render. */
export function resolveLink({ label, target }: Link): ResolvedLink {
  if (target.kind !== "url") {
    return { label, href: hrefFor(target), external: false };
  }
  return { label, href: target.url, external: !target.url.startsWith("/") };
}

/** True for http(s) links, which open in a new tab. mailto: and tel: don't. */
export function opensInNewTab(href: string): boolean {
  return /^https?:\/\//.test(href);
}
