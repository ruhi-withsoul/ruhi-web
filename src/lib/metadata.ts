import type { Metadata } from "next";
import { logoAssets } from "@/config/brand-assets";
import { siteConfig } from "@/config/site";
import type { Image, Seo } from "@/lib/cms";

type PageSeo = {
  title: string;
  description: string;
  image: Image | null;
  noindex: boolean;
};

/**
 * A page's SEO, falling back field by field to the site default, then to
 * siteConfig. Next replaces (doesn't merge) `openGraph` between layout and
 * page, so every page builds the whole object through here.
 */
export function resolveSeo(seo: Seo | null, fallback: Seo | null): PageSeo {
  return {
    title:
      seo?.title ??
      fallback?.title ??
      `${siteConfig.name} — ${siteConfig.tagline}`,
    description:
      seo?.description ?? fallback?.description ?? siteConfig.description,
    image: seo?.ogImage ?? fallback?.ogImage ?? null,
    noindex: seo?.noindex ?? fallback?.noindex ?? false,
  };
}

/**
 * Metadata for SEO. `path` sets the canonical URL; leave it out in layouts,
 * or every page below would inherit the layout's canonical.
 */
export function seoMetadata(
  { title, description, image, noindex }: PageSeo,
  path?: string,
): Metadata {
  return {
    title,
    description,
    ...(path && { alternates: { canonical: path } }),
    openGraph: {
      siteName: siteConfig.name,
      locale: siteConfig.locale.replace("-", "_"),
      type: "website",
      ...(path && { url: path }),
      title,
      description,
      ...(image && {
        images: [
          {
            url: image.url,
            width: image.width,
            height: image.height,
            alt: image.alt,
          },
        ],
      }),
    },
    ...(noindex && { robots: { index: false, follow: false } }),
  };
}

/**
 * schema.org Organization for the home page, so search engines know the
 * business, its logo and its profiles. `siteUrl` is absolute.
 */
export function organizationJsonLd({
  siteUrl,
  instagramUrl,
}: {
  siteUrl: string;
  instagramUrl: string | null;
}) {
  const base = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: `${base}/`,
    logo: `${base}${logoAssets.full.src.maroon}`,
    slogan: siteConfig.tagline,
    ...(instagramUrl && { sameAs: [instagramUrl] }),
  };
}
