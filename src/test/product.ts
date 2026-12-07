import type { Filling, Product } from "@/lib/cms";

/** A valid product for tests; override what the test is about. */
export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "p1",
    name: "The Ruhi Box",
    slug: "the-ruhi-box",
    category: {
      name: "Gift Boxes",
      slug: "gift-boxes",
      path: ["gifting", "gift-boxes"],
    },
    collections: [],
    shortDescription: "Chocolates and cashews in a keepsake box.",
    description: null,
    price: 125000,
    compareAtPrice: null,
    priceOnRequest: false,
    images: [
      {
        url: "https://images.ctfassets.net/s/a/b/box.png",
        width: 1200,
        height: 1500,
        alt: "The Ruhi Box, tied with ribbon",
      },
    ],
    contents: [],
    minOrderQty: 1,
    leadTimeDays: 1,
    customisable: false,
    availability: "inStock",
    featured: true,
    variants: [],
    fillings: null,
    food: null,
    countryOfOrigin: "India",
    seo: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

/** A filling for tests: ₹90, available, no image. */
export function makeFilling(overrides: Partial<Filling> = {}): Filling {
  return {
    id: "f1",
    name: "Roasted cashews",
    description: "50 g",
    image: null,
    price: 9000,
    soldOut: false,
    vegMark: "veg",
    allergens: null,
    ...overrides,
  };
}
