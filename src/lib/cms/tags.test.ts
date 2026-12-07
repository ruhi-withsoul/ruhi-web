import { describe, expect, it } from "vitest";
import { tagsForWebhook } from "./contentful/webhook";
import { READ_TAGS, TAG } from "./tags";

/*
 * Revalidation coverage: a CMS change must expire every cached read that
 * shows it. A read is expired when the webhook's tags share at least one
 * tag with the read's tags (see READ_TAGS). `cms` is left out of the
 * comparison: it is on every read, and only asset/SEO changes send it.
 */

const publish = (contentType: string, slug?: string) => ({
  sys: { id: "e1", type: "Entry", contentType: { sys: { id: contentType } } },
  ...(slug && { fields: { slug: { "en-IN": slug } } }),
});
const unpublish = (contentType: string) => ({
  sys: {
    id: "e1",
    type: "DeletedEntry",
    contentType: { sys: { id: contentType } },
  },
});

function expires(payload: unknown, readTags: readonly string[]): boolean {
  const sent = new Set(tagsForWebhook(payload) ?? []);
  sent.delete(TAG.all);
  return readTags.some((tag) => sent.has(tag));
}

describe("publishing a product revalidates", () => {
  const event = publish("product", "the-ruhi-box");

  it.each([
    ["its own page", READ_TAGS.product("the-ruhi-box")],
    ["/shop, category pages and home grids", READ_TAGS.products()],
    ["related grids on other product pages", READ_TAGS.products()],
    ["collection pages it appears on", READ_TAGS.collection("thank-you")],
    ["collection grids", READ_TAGS.products("thank-you")],
    ["the list of product pages to build", READ_TAGS.productSlugs],
    ["the sitemap", READ_TAGS.sitemap],
  ])("%s", (_, readTags) => {
    expect(expires(event, readTags)).toBe(true);
  });

  it("but not other products' pages (their related grid is a listing)", () => {
    expect(expires(event, READ_TAGS.product("celebration-box"))).toBe(false);
  });

  it("unpublishing (no slug) still reaches listings and the sitemap", () => {
    const event = unpublish("product");
    expect(expires(event, READ_TAGS.products())).toBe(true);
    expect(expires(event, READ_TAGS.sitemap)).toBe(true);
    // Its own page is cached under entry:<id>.
    expect(tagsForWebhook(event)).toContain("entry:e1");
  });
});

describe.each(["productVariant", "filling"])(
  "publishing a %s revalidates",
  (contentType) => {
    it.each([
      ["every product page", READ_TAGS.product("any")],
      ["every listing", READ_TAGS.products()],
    ])("%s", (_, readTags) => {
      expect(expires(publish(contentType), readTags)).toBe(true);
    });
  },
);

describe("publishing a category revalidates", () => {
  it.each([
    ["category pages and /shop pills", READ_TAGS.categories],
    ["product pages (breadcrumbs)", READ_TAGS.product("any")],
    ["listings", READ_TAGS.products()],
    ["the sitemap", READ_TAGS.sitemap],
  ])("%s", (_, readTags) => {
    expect(expires(publish("category", "gift-boxes"), readTags)).toBe(true);
  });
});

describe("publishing a collection revalidates", () => {
  it.each([
    ["its page", READ_TAGS.collection("thank-you")],
    ["/collections", READ_TAGS.collections],
    ["the list of collection pages to build", READ_TAGS.collectionSlugs],
    ["the sitemap", READ_TAGS.sitemap],
  ])("%s", (_, readTags) => {
    expect(expires(publish("collection", "thank-you"), readTags)).toBe(true);
  });
});

describe("publishing a page revalidates", () => {
  it.each([
    ["its page", READ_TAGS.page("our-story")],
    ["the sitemap", READ_TAGS.sitemap],
  ])("%s", (_, readTags) => {
    expect(expires(publish("page", "our-story"), readTags)).toBe(true);
  });
});
