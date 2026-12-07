import { describe, expect, it } from "vitest";
import { tagsForWebhook } from "./webhook";

const entry = (contentType: string, id: string, slug?: string) => ({
  sys: {
    id,
    type: "Entry",
    contentType: {
      sys: { type: "Link", linkType: "ContentType", id: contentType },
    },
  },
  ...(slug && { fields: { slug: { "en-IN": slug }, name: { "en-IN": "x" } } }),
});
const deleted = (contentType: string, id: string) => ({
  sys: { id, type: "DeletedEntry", contentType: { sys: { id: contentType } } },
});

describe("tagsForWebhook", () => {
  it.each([
    [
      "product",
      "cashew-pouch",
      ["entry:e1", "products", "product:cashew-pouch"],
    ],
    ["page", "our-story", ["entry:e1", "page", "page:our-story"]],
    [
      "collection",
      "thank-you",
      ["entry:e1", "collection", "collection:thank-you", "product", "products"],
    ],
    ["category", "gift-boxes", ["entry:e1", "category"]],
    ["siteSettings", undefined, ["entry:e1", "site-settings"]],
    ["link", undefined, ["entry:e1", "site-settings", "page"]],
    ["linkGroup", undefined, ["entry:e1", "site-settings"]],
    ["productVariant", undefined, ["entry:e1", "product", "products"]],
    ["filling", undefined, ["entry:e1", "product", "products"]],
    ["testimonial", undefined, ["entry:e1", "page"]],
    ["sectionHero", undefined, ["entry:e1", "page"]],
    ["sectionWhatsAppCallout", undefined, ["entry:e1", "page"]],
    ["seo", undefined, ["entry:e1", "cms"]],
    ["somethingNew", undefined, ["entry:e1", "cms"]],
  ])("maps a %s publish to its tags", (contentType, slug, tags) => {
    expect(tagsForWebhook(entry(contentType, "e1", slug))).toEqual(tags);
  });

  it("still reaches the entry when it is unpublished (no fields, no slug)", () => {
    expect(tagsForWebhook(deleted("product", "p9"))).toEqual([
      "entry:p9",
      "products",
    ]);
  });

  it("refreshes everything when an asset changes", () => {
    expect(tagsForWebhook({ sys: { id: "a1", type: "Asset" } })).toEqual([
      "cms",
    ]);
    expect(tagsForWebhook({ sys: { id: "a1", type: "DeletedAsset" } })).toEqual(
      ["cms"],
    );
  });

  it("returns null for payloads it doesn't understand", () => {
    expect(tagsForWebhook(null)).toBeNull();
    expect(tagsForWebhook({ hello: "world" })).toBeNull();
    expect(
      tagsForWebhook({ sys: { id: "c1", type: "ContentType" } }),
    ).toBeNull();
  });
});
