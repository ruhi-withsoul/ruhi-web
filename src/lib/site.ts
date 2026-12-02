import { cache } from "react";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import {
  getCategoryTree,
  getSiteSettings,
  type CategoryNode,
  type GrievanceOfficer,
  type Link,
  type LinkGroup,
  type Seo,
} from "@/lib/cms";
import { hrefFor, resolveLink, routes, type ResolvedLink } from "@/lib/routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";

/**
 * Everything the site chrome (header, menu, footer, metadata) needs, with
 * config fallbacks so the shell still renders if the settings entry is
 * missing or invalid.
 */

export type NavItem = ResolvedLink & {
  /** Sub-links shown in a dropdown. Empty for a plain link. */
  children: ResolvedLink[];
};

export type FooterGroup = { title: string; links: ResolvedLink[] };

export type Announcement = { text: string; link: ResolvedLink | null };

/** Who runs the shop, for the footer and food labels. */
export type Business = {
  /** The registered name; the brand name until it is filled in. */
  name: string;
  /** One string per line; empty until filled in. */
  address: string[];
  grievanceOfficer: GrievanceOfficer | null;
  fssaiNumber: string | null;
};

export type Site = {
  tagline: string;
  deliveryNote: string;
  announcement: Announcement | null;
  instagramUrl: string | null;
  /** Digits with country code: for messages with pre-filled text. */
  whatsappNumber: string;
  whatsappUrl: string;
  /** Shown on the Contact page. */
  contactEmail: string;
  nav: NavItem[];
  footerGroups: FooterGroup[];
  business: Business;
  /** Null when the CMS has none; metadata then uses siteConfig. */
  defaultSeo: Seo | null;
};

/** Used when Site settings can't be read. */
const FALLBACK_NAV: Link[] = [
  { label: "Shop", target: { kind: "url", url: routes.shop } },
  { label: "Collections", target: { kind: "url", url: routes.collections } },
];

/**
 * Resolve the menu. The item that links to /shop gets the top-level
 * categories as children, but only when there are two or more: with one,
 * a dropdown would hold a single link, so Shop stays a plain link.
 */
export function buildNav(
  links: readonly Link[],
  categoryTree: readonly CategoryNode[],
): NavItem[] {
  const categories =
    categoryTree.length >= 2
      ? categoryTree.map((c) => ({
          label: c.name,
          href: hrefFor({ kind: "category", path: c.path }),
          external: false,
        }))
      : [];
  return links.map((link) => {
    const resolved = resolveLink(link);
    const isShop = !resolved.external && resolved.href === routes.shop;
    return { ...resolved, children: isShop ? categories : [] };
  });
}

/** Resolve footer groups, leaving out any with no links. */
export function buildFooterGroups(groups: readonly LinkGroup[]): FooterGroup[] {
  return groups
    .filter((group) => group.links.length > 0)
    .map((group) => ({
      title: group.title,
      links: group.links.map(resolveLink),
    }));
}

/** The site chrome for this request. Cached per request; CMS reads are 'use cache'. */
export const getSite = cache(async (): Promise<Site> => {
  const [settings, tree] = await Promise.all([
    getSiteSettings(),
    getCategoryTree(),
  ]);
  const whatsappNumber =
    settings?.whatsappNumber ?? env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  return {
    tagline: settings?.tagline ?? siteConfig.tagline,
    deliveryNote: settings?.deliveryNote ?? siteConfig.deliveryNote,
    announcement: settings?.announcement
      ? {
          text: settings.announcement,
          link: settings.announcementLink
            ? resolveLink(settings.announcementLink)
            : null,
        }
      : null,
    instagramUrl: settings?.instagramUrl ?? null,
    whatsappNumber,
    whatsappUrl: buildWhatsAppUrl(whatsappNumber),
    contactEmail: settings?.contactEmail ?? siteConfig.contactEmail,
    nav: buildNav(settings?.navLinks ?? FALLBACK_NAV, tree),
    footerGroups: buildFooterGroups(settings?.footerLinkGroups ?? []),
    business: {
      name: settings?.businessName ?? siteConfig.name,
      address: settings?.businessAddress ?? [],
      grievanceOfficer: settings?.grievanceOfficer ?? null,
      fssaiNumber: settings?.fssaiNumber ?? null,
    },
    defaultSeo: settings?.defaultSeo ?? null,
  };
});
