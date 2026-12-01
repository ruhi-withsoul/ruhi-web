import { describe, expect, it } from "vitest";
import { createFixtureClient } from "./fixture-client";

const client = createFixtureClient("919812345678");

describe("fixture CMS client", () => {
  it("filters by content type and slug", async () => {
    const pages = await client.getEntries({
      content_type: "page",
      "fields.slug": "our-story",
      limit: 1,
    });
    expect(pages.items.map((p) => p.fields.slug)).toEqual(["our-story"]);
    expect(pages.includes?.Entry?.length).toBeGreaterThan(0);
  });

  it("filters featured products in a set of categories, sorted by name", async () => {
    const all = await client.getEntries({ content_type: "category" });
    const boxes = all.items.find((c) => c.fields.slug === "gift-boxes");
    const products = await client.getEntries({
      content_type: "product",
      order: "fields.name",
      "fields.featured": true,
      "fields.category.sys.id[in]": boxes?.sys.id ?? "",
    });
    expect(products.items.map((p) => p.fields.slug)).toEqual(["the-ruhi-box"]);
  });

  it("refuses query parameters it does not understand", async () => {
    await expect(
      client.getEntries({ content_type: "product", "fields.price[gte]": 1 }),
    ).rejects.toThrow(/unsupported/);
  });
});
