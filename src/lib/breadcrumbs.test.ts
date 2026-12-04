import { describe, expect, it } from "vitest";
import { collectionCrumbs, shopCrumbs } from "./breadcrumbs";

const trail = [
  { name: "Gifting", slug: "gifting", path: ["gifting"] },
  {
    name: "Wedding Favours",
    slug: "wedding-favours",
    path: ["gifting", "wedding-favours"],
  },
];

describe("shopCrumbs", () => {
  it("runs Home › Shop › categories, each with its URL", () => {
    expect(shopCrumbs(trail)).toEqual([
      { name: "Home", href: "/" },
      { name: "Shop", href: "/shop" },
      { name: "Gifting", href: "/shop/gifting" },
      { name: "Wedding Favours", href: "/shop/gifting/wedding-favours" },
    ]);
  });

  it("ends with the current item when given", () => {
    const crumbs = shopCrumbs(trail, {
      name: "Wedding Favour Box",
      href: "/products/wedding-favour-box",
    });
    expect(crumbs.at(-1)).toEqual({
      name: "Wedding Favour Box",
      href: "/products/wedding-favour-box",
    });
    expect(crumbs).toHaveLength(5);
  });
});

describe("collectionCrumbs", () => {
  it("is Home › Collections › the collection", () => {
    expect(collectionCrumbs({ title: "Thank-you", slug: "thank-you" })).toEqual(
      [
        { name: "Home", href: "/" },
        { name: "Collections", href: "/collections" },
        { name: "Thank-you", href: "/collections/thank-you" },
      ],
    );
  });
});
