import { describe, expect, it } from "vitest";
import { makeProduct } from "@/test/product";
import {
  categoryTrail,
  findCategoryByPath,
  paginate,
  parseSort,
  pickRelatedProducts,
  sortProducts,
} from "./catalogue";
import type { Category, Product } from "./types";

const names = (list: readonly Product[]) => list.map((p) => p.name);

/** A product named `name` (id and slug follow). */
const product = (name: string, overrides: Partial<Product> = {}) =>
  makeProduct({
    id: name,
    name,
    slug: name.toLowerCase(),
    featured: false,
    ...overrides,
  });

describe("parseSort", () => {
  it.each(["featured", "price-asc", "price-desc", "newest"])(
    "accepts %s",
    (value) => expect(parseSort(value)).toBe(value),
  );

  it.each([undefined, "", "cheapest", "PRICE-ASC", ["price-asc"], 3])(
    "falls back to featured for %j",
    (value) => expect(parseSort(value)).toBe("featured"),
  );
});

describe("sortProducts", () => {
  const onRequest = { price: null, priceOnRequest: true };
  const list = [
    product("Cashew", { price: 35000 }),
    product("Wedding", onRequest),
    product("Box", { price: 125000, featured: true }),
    product("Almond", onRequest),
    product("Rose", { price: 45000, featured: true }),
  ];

  it("featured: featured first, then by name", () => {
    expect(names(sortProducts(list, "featured"))).toEqual([
      "Box",
      "Rose",
      "Almond",
      "Cashew",
      "Wedding",
    ]);
  });

  it("price-asc: cheapest first, price on request last", () => {
    expect(names(sortProducts(list, "price-asc"))).toEqual([
      "Cashew",
      "Rose",
      "Box",
      "Almond",
      "Wedding",
    ]);
  });

  it("price-desc: dearest first, price on request still last", () => {
    expect(names(sortProducts(list, "price-desc"))).toEqual([
      "Box",
      "Rose",
      "Cashew",
      "Almond",
      "Wedding",
    ]);
  });

  it("sorts by the lowest option price (what “From” shows)", () => {
    const withOptions = product("Pouch", {
      price: 90000,
      variants: [
        { id: "a", label: "Small", price: 20000, sku: null },
        { id: "b", label: "Large", price: null, sku: null },
      ],
    });
    expect(
      names(sortProducts([list[0] as Product, withOptions], "price-asc")),
    ).toEqual(["Pouch", "Cashew"]);
  });

  it("newest: latest createdAt first, unknown dates last", () => {
    const dated = [
      product("Old", { createdAt: "2026-01-01T00:00:00Z" }),
      product("Unknown", { createdAt: null }),
      product("New", { createdAt: "2026-06-01T00:00:00Z" }),
    ];
    expect(names(sortProducts(dated, "newest"))).toEqual([
      "New",
      "Old",
      "Unknown",
    ]);
  });

  it("returns a copy", () => {
    const copy = sortProducts(list, "price-asc");
    expect(copy).not.toBe(list);
    expect(names(list)[0]).toBe("Cashew");
  });
});

describe("paginate", () => {
  const list = ["A", "B", "C", "D", "E"].map((n) => product(n));

  it("returns the slice and the total before paging", () => {
    const page = paginate(list, { skip: 1, limit: 2 });
    expect(names(page.items)).toEqual(["B", "C"]);
    expect(page.total).toBe(5);
  });

  it("returns everything without a limit", () => {
    expect(paginate(list, {}).items).toHaveLength(5);
  });

  it("returns nothing past the end", () => {
    expect(paginate(list, { skip: 10, limit: 2 })).toEqual({
      items: [],
      total: 5,
    });
  });
});

describe("pickRelatedProducts", () => {
  const boxes = {
    name: "Gift Boxes",
    slug: "gift-boxes",
    path: ["gifting", "gift-boxes"],
  };
  const pouches = {
    name: "Thank-you Pouches",
    slug: "thank-you-pouches",
    path: ["gifting", "thank-you-pouches"],
  };
  const clothing = { name: "Clothing", slug: "clothing", path: ["clothing"] };

  const current = product("Current", { category: boxes });
  const candidates = [
    product("Pouch A", { category: pouches }),
    current,
    product("Box A", { category: boxes }),
    product("Box Sold", { category: boxes, availability: "soldOut" }),
    product("Shirt", { category: clothing }),
    product("Pouch B", { category: pouches }),
    product("Box B", { category: boxes, availability: "madeToOrder" }),
  ];

  it("puts the same category first, then the same top-level category", () => {
    expect(names(pickRelatedProducts(current, candidates, 4))).toEqual([
      "Box A",
      "Box B",
      "Pouch A",
      "Pouch B",
    ]);
  });

  it("never includes the product itself, sold-out items or other branches", () => {
    const related = names(pickRelatedProducts(current, candidates, 10));
    expect(related).not.toContain("Current");
    expect(related).not.toContain("Box Sold");
    expect(related).not.toContain("Shirt");
  });

  it("respects the limit", () => {
    expect(pickRelatedProducts(current, candidates, 1)).toHaveLength(1);
    expect(pickRelatedProducts(current, candidates, 0)).toEqual([]);
  });

  it("is empty when nothing else fits", () => {
    expect(pickRelatedProducts(current, [current], 4)).toEqual([]);
  });
});

describe("category paths", () => {
  const category = (
    name: string,
    path: string[],
    parent: Category | null = null,
  ): Category => ({
    id: path.join("/"),
    name,
    slug: path.at(-1) ?? "",
    path,
    parent: parent && {
      name: parent.name,
      slug: parent.slug,
      path: parent.path,
    },
    description: null,
    image: null,
    order: 0,
    updatedAt: null,
  });
  const gifting = category("Gifting", ["gifting"]);
  const favours = category(
    "Wedding Favours",
    ["gifting", "wedding-favours"],
    gifting,
  );
  // A same-named slug in another branch must not be confused with it.
  const clothing = category("Clothing", ["clothing"]);
  const clothingFavours = category(
    "Favours",
    ["clothing", "wedding-favours"],
    clothing,
  );
  const all = [gifting, favours, clothing, clothingFavours];

  it("finds a category only by its full path", () => {
    expect(findCategoryByPath(all, ["gifting", "wedding-favours"])).toBe(
      favours,
    );
    expect(findCategoryByPath(all, ["clothing", "wedding-favours"])).toBe(
      clothingFavours,
    );
    expect(findCategoryByPath(all, ["wedding-favours"])).toBeNull();
    expect(findCategoryByPath(all, ["gifting", "nope"])).toBeNull();
    expect(findCategoryByPath(all, [])).toBeNull();
  });

  it("builds the trail from the top down", () => {
    expect(
      categoryTrail(all, ["gifting", "wedding-favours"])?.map((c) => c.name),
    ).toEqual(["Gifting", "Wedding Favours"]);
  });

  it("returns null when any step is missing", () => {
    expect(categoryTrail(all, ["gifting", "wedding-favours", "x"])).toBeNull();
    expect(categoryTrail(all, ["nope", "wedding-favours"])).toBeNull();
    expect(categoryTrail(all, [])).toBeNull();
  });
});
