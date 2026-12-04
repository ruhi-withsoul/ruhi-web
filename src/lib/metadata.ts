import type { Metadata } from "next";
import { SHARE_IMAGE_SIZE } from "@/components/og/share-card";
import { logoAssets } from "@/config/brand-assets";
import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/lib/absolute-url";
import type { Image, Product, Seo } from "@/lib/cms";
import { priceSummary } from "@/lib/product-display";
import { routes } from "@/lib/routes";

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
  email,
}: {
  siteUrl: string;
  instagramUrl: string | null;
  email: string;
}) {
  const base = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: `${base}/`,
    logo: `${base}${logoAssets.full.src.maroon}`,
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    email,
    ...(instagramUrl && { sameAs: [instagramUrl] }),
  };
}

/**
 * schema.org WebSite for the home page: how Google learns the site's name
 * for search results ("Ruhi", not the domain). `siteUrl` is absolute.
 */
export function websiteJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: `${siteUrl.replace(/\/$/, "")}/`,
  };
}

/** schema.org BreadcrumbList. Each crumb's href becomes an absolute URL. */
export function breadcrumbJsonLd(
  crumbs: readonly { name: string; href: string }[],
  siteUrl: string = siteConfig.url,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.href, siteUrl),
    })),
  };
}

const AVAILABILITY: Record<Product["availability"], string> = {
  inStock: "https://schema.org/InStock",
  madeToOrder: "https://schema.org/MadeToOrder",
  soldOut: "https://schema.org/OutOfStock",
};

/** Paise → "1250.00", the form schema.org prices take. */
const schemaPrice = (paise: number) => (paise / 100).toFixed(2);

/**
 * schema.org Product with an Offer (or an AggregateOffer when options cost
 * different amounts). No offer for price on request: there is no price
 * to state. `url` is the canonical path.
 */
export function productJsonLd(
  product: Product,
  url: string,
  siteUrl: string = siteConfig.url,
) {
  const pageUrl = absoluteUrl(url, siteUrl);
  const summary = priceSummary(product);
  const common = {
    priceCurrency: siteConfig.currency,
    availability: AVAILABILITY[product.availability],
    url: pageUrl,
  };

  let offers: object | undefined;
  if (summary.kind === "single") {
    offers = {
      "@type": "Offer",
      price: schemaPrice(summary.amount),
      ...common,
    };
  } else if (summary.kind === "from") {
    const prices = product.variants.map((v) => v.price ?? product.price ?? 0);
    offers = {
      "@type": "AggregateOffer",
      lowPrice: schemaPrice(Math.min(...prices)),
      highPrice: schemaPrice(Math.max(...prices)),
      offerCount: prices.length,
      ...common,
    };
  }

  const description = product.seo?.description ?? product.shortDescription;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: pageUrl,
    image: product.images.map((image) => absoluteUrl(image.url, siteUrl)),
    ...(description && { description }),
    brand: { "@type": "Brand", name: siteConfig.name },
    category: product.category.name,
    ...(offers && { offers }),
  };
}

type EntityMetadataInput = {
  /** Fallback title: the product, category or collection name. */
  name: string;
  description: string | null;
  /** Fallback share image, e.g. a product's first photo. */
  image: Image | null;
  /** The entry's own SEO, which wins field by field. */
  seo: Seo | null;
  /** Canonical path. */
  path: string;
  /** Its generated share card, e.g. `routes.productShareImage(slug)`. */
  shareImage?: string;
};

/**
 * Metadata for a product, category or collection page: its SEO entry
 * first, then its own name, line and image, then the site default. A CMS
 * SEO title is used whole (editors write "… · Ruhi" themselves); a plain
 * name goes through the layout's "%s · Ruhi" template.
 */
export function entityMetadata(
  { name, description, image, seo, path, shareImage }: EntityMetadataInput,
  fallback: Seo | null,
): Metadata {
  const resolved = resolveSeo(
    {
      title: seo?.title ?? name,
      description: seo?.description ?? description,
      ogImage: seo?.ogImage ?? image,
      noindex: seo?.noindex ?? false,
    },
    fallback,
  );
  const base = seoMetadata(resolved, path);
  const metadata = seo?.title
    ? { ...base, title: { absolute: seo.title } }
    : base;
  return shareImage
    ? withShareImage(metadata, {
        url: shareImage,
        alt: `${name} at ${siteConfig.name}`,
      })
    : metadata;
}

/**
 * Point a page's Open Graph and Twitter images at its generated share
 * image. Set explicitly: an opengraph-image file does not replace images
 * that generateMetadata sets, and catch-all routes (categories) can't have
 * one at all. Keeps the rest of `metadata` as it is.
 */
export function withShareImage(
  metadata: Metadata,
  { url, alt }: { url: string; alt: string },
): Metadata {
  const image = { url, alt, ...SHARE_IMAGE_SIZE, type: "image/png" };
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

/**
 * The brand card (the home share image): for home, CMS pages without a
 * share image of their own, and anything else without a card.
 */
export function withBrandShareImage(metadata: Metadata): Metadata {
  return withShareImage(metadata, {
    url: routes.homeShareImage,
    alt: `${siteConfig.name} — ${siteConfig.tagline}`,
  });
}
