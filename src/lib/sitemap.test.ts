import { describe, expect, it } from "vitest";
import { buildSitemap } from "./sitemap";

const SITE = "https://ruhi.in";

describe("buildSitemap", () => {
  const sitemap = buildSitemap(
    {
      pages: [
        { slug: "home", updatedAt: "2026-03-01T00:00:00Z" },
        { slug: "our-story", updatedAt: "2026-02-01T00:00:00Z" },
      ],
      categories: [
        { path: ["gifting"], updatedAt: "2026-01-01T00:00:00Z" },
        { path: ["gifting", "gift-boxes"], updatedAt: null },
      ],
      collections: [{ slug: "thank-you", updatedAt: "2026-04-01T00:00:00Z" }],
      products: [
        { slug: "the-ruhi-box", updatedAt: "2026-05-01T00:00:00Z" },
        { slug: "cashew-pouch", updatedAt: "2026-06-01T00:00:00Z" },
      ],
    },
    SITE,
  );
  const urls = sitemap.map((e) => e.url);

  it("lists every kind of page with absolute URLs, home once", () => {
    expect(urls).toEqual([
      `${SITE}/`,
      `${SITE}/our-story`,
      `${SITE}/shop`,
      `${SITE}/shop/gifting`,
      `${SITE}/shop/gifting/gift-boxes`,
      `${SITE}/collections`,
      `${SITE}/collections/thank-you`,
      `${SITE}/products/the-ruhi-box`,
      `${SITE}/products/cashew-pouch`,
      `${SITE}/enquire`,
    ]);
  });

  it("dates each entry from the CMS; listings take their newest item", () => {
    const at = (url: string) =>
      sitemap.find((e) => e.url === `${SITE}${url}`)?.lastModified;
    expect(at("/")).toBe("2026-03-01T00:00:00Z");
    expect(at("/shop")).toBe("2026-06-01T00:00:00Z");
    expect(at("/collections")).toBe("2026-04-01T00:00:00Z");
    expect(at("/products/the-ruhi-box")).toBe("2026-05-01T00:00:00Z");
    // Unknown dates are left out rather than guessed.
    expect(at("/shop/gifting/gift-boxes")).toBeUndefined();
  });

  it("still lists home when the CMS has no home page", () => {
    const empty = buildSitemap(
      { pages: [], categories: [], collections: [], products: [] },
      SITE,
    );
    expect(empty.map((e) => e.url)).toEqual([
      `${SITE}/`,
      `${SITE}/shop`,
      `${SITE}/collections`,
      `${SITE}/enquire`,
    ]);
  });
});
