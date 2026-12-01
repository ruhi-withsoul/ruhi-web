import { describe, expect, it } from "vitest";
import type { Seo } from "@/lib/cms";
import { organizationJsonLd, resolveSeo, seoMetadata } from "./metadata";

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
      }),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Ruhi",
      url: "https://ruhi.example/",
      logo: "https://ruhi.example/brand/logos/ruhi-full-maroon.svg",
      slogan: "Crafted with Soul",
      sameAs: ["https://instagram.com/ruhi"],
    });
  });

  it("leaves out sameAs without an Instagram profile", () => {
    expect(
      organizationJsonLd({
        siteUrl: "https://ruhi.example",
        instagramUrl: null,
      }),
    ).not.toHaveProperty("sameAs");
  });
});
