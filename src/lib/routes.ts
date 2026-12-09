import type { Link, LinkTarget } from "@/lib/cms";

/**
 * The site's URL scheme, in one place. Every link in the app is built here:
 * entities through `hrefFor`, CMS link entries through `resolveLink`. The
 * route folders in src/app follow the same shapes.
 */

/** The page slug that is served at "/". */
export const HOME_SLUG = "home";

/** The contact page, which has its own illustration. */
export const CONTACT_SLUG = "contact";

export const routes = {
  home: "/",
  shop: "/shop",
  collections: "/collections",
  checkout: "/checkout",
  checkoutSent: "/checkout/sent",
  /** Weddings and other large orders: an enquiry, not a bag. */
  enquire: "/enquire",
  enquireSent: "/enquire/sent",
  /** Find an order by its ref and phone. */
  track: "/track",
  /** /track with the reference filled in (never the phone). */
  trackRef: (ref: string) => `/track?ref=${encodeURIComponent(ref)}`,
  signIn: "/sign-in",
  account: "/account",
  /** The orders desk, for the Ruhi team. */
  admin: "/admin",
  /** Who is on the team; owners invite and remove people here. */
  adminTeam: "/admin/team",
  /**
   * The desk with a tab, a search and an open order, each left out when
   * empty (the "open" tab is the default). Same keys the page reads.
   */
  adminView: ({
    status,
    q,
    order,
  }: {
    status?: string;
    q?: string;
    order?: string;
  }) => deskUrl("/admin", { status, q, order }),
  /** Wedding and large-order enquiries, for the Ruhi team. */
  adminEnquiries: "/admin/enquiries",
  /** The enquiries desk with a tab, a search and an open enquiry, as adminView. */
  adminEnquiriesView: ({
    status,
    q,
    enquiry,
  }: {
    status?: string;
    q?: string;
    enquiry?: string;
  }) => deskUrl("/admin/enquiries", { status, q, enquiry }),
  /** Where Google and sign-in email links come back to (a route handler). */
  authCallback: "/auth/callback",
  /** Sign in, then come back to `next` (a site path). */
  signInThen: (next: string) => `/sign-in?next=${encodeURIComponent(next)}`,
  /** A CMS page: "home" → "/", anything else → "/<slug>". */
  page: (slug: string) => (slug === HOME_SLUG ? "/" : `/${slug}`),
  product: (slug: string) => `/products/${slug}`,
  /** A category by its full path, e.g. ["gifting", "gift-boxes"] → "/shop/gifting/gift-boxes". */
  category: (path: readonly string[]) => `/shop/${path.join("/")}`,
  collection: (slug: string) => `/collections/${slug}`,
  /** Share images (opengraph-image routes), set explicitly in metadata. */
  homeShareImage: "/opengraph-image",
  shopShareImage: "/shop/opengraph-image",
  collectionsShareImage: "/collections/opengraph-image",
  productShareImage: (slug: string) => `/products/${slug}/opengraph-image`,
  collectionShareImage: (slug: string) =>
    `/collections/${slug}/opengraph-image`,
  /**
   * A category's share image. Categories live under a catch-all route,
   * which can't hold an opengraph-image file, so it has its own route.
   */
  categoryShareImage: (path: readonly string[]) =>
    `/share-image/category/${path.join("/")}`,
} as const;

/**
 * A desk's URL with its view in the query, each part left out when empty
 * (the "open" tab is the default).
 */
function deskUrl(
  path: string,
  { status, ...rest }: { status?: string } & Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  if (status && status !== "open") params.set("status", status);
  for (const [key, value] of Object.entries(rest)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

/** Anything on this site with its own URL. */
type Routable = Exclude<LinkTarget, { kind: "url" }>;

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

/** Spread on an <a> that opens another site in a new tab. */
export const NEW_TAB = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

/**
 * A "come back here after" value made safe: a path on this site, or the
 * account page. Refuses other sites ("https://…", "//evil.example",
 * "/\\evil.example"), so a sign-in link can't send someone elsewhere.
 */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/")) return routes.account;
  if (value.startsWith("//") || value.startsWith("/\\")) return routes.account;
  // Control characters (tabs, newlines) can bend how a URL is read.
  if (/[\u0000-\u001f\u007f]/.test(value)) return routes.account;
  return value;
}
