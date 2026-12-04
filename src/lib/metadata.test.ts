import { describe, expect, it } from "vitest";
import type { Seo } from "@/lib/cms";
import { makeProduct } from "@/test/product";
import {
  breadcrumbJsonLd,
  entityMetadata,
  organizationJsonLd,
  productJsonLd,
  resolveSeo,
  seoMetadata,
  websiteJsonLd,
  withBrandShareImage,
} from "./metadata";

const image = { url: "https://x/og.png", width: 1200, height: 630, alt: "" };
const siteDefault: Seo = {
  title: "Ruhi — Crafted with Soul",
  description: "Thoughtful things, made with care.",
  ogImage: image,
  noindex: false,
};

describe("resolveSeo", () => {
  it("prefers the page's SEO, field by field", () => {
    expect(
      resolveSeo(
        { title: "Home", description: null, ogImage: null, noindex: false },
        siteDefault,
      ),
    ).toEqual({
      title: "Home",
      description: "Thoughtful things, made with care.",
      image,
      noindex: false,
    });
  });

  it("falls back to site config when the CMS has nothing", () => {
    expect(resolveSeo(null, null)).toMatchObject({
      title: "Ruhi — Crafted with Soul",
      image: null,
      noindex: false,
    });
  });
});

describe("seoMetadata", () => {
  it("sets the canonical and Open Graph URL only when given a path", () => {
    const seo = resolveSeo(null, siteDefault);
    expect(seoMetadata(seo, "/")).toMatchObject({
      alternates: { canonical: "/" },
      openGraph: { url: "/", siteName: "Ruhi", locale: "en_IN" },
    });
    expect(seoMetadata(seo)).not.toHaveProperty("alternates");
  });

  it("asks search engines to skip noindex pages", () => {
    expect(
      seoMetadata({ ...resolveSeo(null, siteDefault), noindex: true }),
    ).toMatchObject({ robots: { index: false, follow: false } });
  });
});

describe("organizationJsonLd", () => {
  it("names Ruhi with an absolute logo and Instagram as sameAs", () => {
    expect(
      organizationJsonLd({
        siteUrl: "https://ruhi.example/",
        instagramUrl: "https://instagram.com/ruhi",
        email: "hello@ruhi.example",
      }),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Ruhi",
      url: "https://ruhi.example/",
      logo: "https://ruhi.example/brand/logos/ruhi-full-maroon.svg",
      slogan: "Crafted with Soul",
      description: expect.any(String),
      email: "hello@ruhi.example",
      sameAs: ["https://instagram.com/ruhi"],
    });
  });

  it("leaves out sameAs without an Instagram profile", () => {
    expect(
      organizationJsonLd({
        siteUrl: "https://ruhi.example",
        instagramUrl: null,
        email: "hello@ruhi.example",
      }),
    ).not.toHaveProperty("sameAs");
  });
});

describe("websiteJsonLd", () => {
  it("names the site Ruhi at its root URL", () => {
    expect(websiteJsonLd("https://ruhi.example")).toEqual({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Ruhi",
      url: "https://ruhi.example/",
    });
  });
});

describe("withBrandShareImage", () => {
  it("points Open Graph and Twitter at the brand card, keeping the rest", () => {
    const metadata = withBrandShareImage({
      title: "Our Story",
      openGraph: { title: "Our Story", images: [image] },
    });
    const card = expect.objectContaining({
      url: "/opengraph-image",
      width: 1200,
      height: 630,
    });
    expect(metadata.title).toBe("Our Story");
    expect(metadata.openGraph).toMatchObject({ title: "Our Story" });
    expect(metadata.openGraph?.images).toEqual([card]);
    expect(metadata.twitter).toEqual({
      card: "summary_large_image",
      images: [card],
    });
  });
});

describe("breadcrumbJsonLd", () => {
  it("lists crumbs in order with absolute URLs", () => {
    const data = breadcrumbJsonLd(
      [
        { name: "Home", href: "/" },
        { name: "Shop", href: "/shop" },
      ],
      "https://ruhi.in",
    );
    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://ruhi.in/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Shop",
        item: "https://ruhi.in/shop",
      },
    ]);
  });
});

describe("productJsonLd", () => {
  const url = "/products/the-ruhi-box";
  const site = "https://ruhi.in";

  it("has an INR Offer with the price and availability", () => {
    const data = productJsonLd(makeProduct(), url, site);
    expect(data).toMatchObject({
      "@type": "Product",
      name: "The Ruhi Box",
      url: "https://ruhi.in/products/the-ruhi-box",
      image: ["https://images.ctfassets.net/s/a/b/box.png"],
      offers: {
        "@type": "Offer",
        price: "1250.00",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
      },
    });
  });

  it.each([
    ["madeToOrder", "https://schema.org/MadeToOrder"],
    ["soldOut", "https://schema.org/OutOfStock"],
  ] as const)("maps %s availability", (availability, expected) => {
    const data = productJsonLd(makeProduct({ availability }), url, site);
    expect(data.offers).toMatchObject({ availability: expected });
  });

  it("uses an AggregateOffer when options cost different amounts", () => {
    const product = makeProduct({
      price: 35000,
      variants: [
        { id: "a", label: "100 g", price: null, sku: null },
        { id: "b", label: "200 g", price: 65000, sku: null },
      ],
    });
    expect(productJsonLd(product, url, site).offers).toMatchObject({
      "@type": "AggregateOffer",
      lowPrice: "350.00",
      highPrice: "650.00",
      offerCount: 2,
    });
  });

  it("omits the offer for price on request", () => {
    const data = productJsonLd(
      makeProduct({ price: null, priceOnRequest: true }),
      url,
      site,
    );
    expect(data).not.toHaveProperty("offers");
  });

  it("makes site-relative image paths absolute", () => {
    const product = makeProduct({
      images: [{ url: "/fixture-images/a.png", width: 1, height: 1, alt: "" }],
    });
    expect(productJsonLd(product, url, site).image).toEqual([
      "https://ruhi.in/fixture-images/a.png",
    ]);
  });
});

describe("entityMetadata", () => {
  const image = {
    url: "https://x/a.png",
    width: 1200,
    height: 1500,
    alt: "A box",
  };
  const fallback: Seo = {
    title: "Ruhi — Crafted with Soul",
    description: "Site description",
    ogImage: null,
    noindex: false,
  };

  it("uses the name (templated), description, image and canonical", () => {
    const meta = entityMetadata(
      {
        name: "The Ruhi Box",
        description: "A box.",
        image,
        seo: null,
        path: "/products/the-ruhi-box",
      },
      fallback,
    );
    expect(meta.title).toBe("The Ruhi Box");
    expect(meta.description).toBe("A box.");
    expect(meta.alternates?.canonical).toBe("/products/the-ruhi-box");
    expect(meta.openGraph?.images).toEqual([
      { url: "https://x/a.png", width: 1200, height: 1500, alt: "A box" },
    ]);
  });

  it("lets the CMS SEO entry win, with its title used whole", () => {
    const meta = entityMetadata(
      {
        name: "Thank-you",
        description: "Line",
        image: null,
        seo: {
          title: "Thank-you · Ruhi",
          description: null,
          ogImage: null,
          noindex: true,
        },
        path: "/collections/thank-you",
      },
      fallback,
    );
    expect(meta.title).toEqual({ absolute: "Thank-you · Ruhi" });
    // Missing SEO fields fall back to the entity's own.
    expect(meta.description).toBe("Line");
    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("falls back to the site description", () => {
    const meta = entityMetadata(
      {
        name: "Gifting",
        description: null,
        image: null,
        seo: null,
        path: "/shop/gifting",
      },
      fallback,
    );
    expect(meta.description).toBe("Site description");
  });

  it("points Open Graph and Twitter at the share card when given", () => {
    const meta = entityMetadata(
      {
        name: "Gifting",
        description: null,
        image,
        seo: null,
        path: "/shop/gifting",
        shareImage: "/share-image/category/gifting",
      },
      fallback,
    );
    const card = expect.objectContaining({
      url: "/share-image/category/gifting",
      alt: "Gifting at Ruhi",
    });
    expect(meta.openGraph?.images).toEqual([card]);
    expect(meta.twitter).toEqual(expect.objectContaining({ images: [card] }));
  });
});
