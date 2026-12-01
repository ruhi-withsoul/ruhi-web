import { describe, expect, it } from "vitest";
import type { ProductVariant } from "@/lib/cms";
import { priceSummary, productNotes } from "./product-display";

const variant = (price: number | null): ProductVariant => ({
  id: `v${price}`,
  label: "Option",
  price,
  sku: null,
});

const priced = {
  price: 125000,
  compareAtPrice: null,
  priceOnRequest: false,
  variants: [],
};

describe("priceSummary", () => {
  it("is a single price without options", () => {
    expect(priceSummary(priced)).toEqual({
      kind: "single",
      amount: 125000,
      compareAt: null,
    });
  });

  it("keeps a higher compare-at price", () => {
    expect(priceSummary({ ...priced, compareAtPrice: 140000 })).toEqual({
      kind: "single",
      amount: 125000,
      compareAt: 140000,
    });
  });

  it("is “on request” when ticked, whatever the price", () => {
    expect(
      priceSummary({ ...priced, price: null, priceOnRequest: true }),
    ).toEqual({ kind: "onRequest" });
  });

  it("starts “from” the lowest option when options differ", () => {
    // An option without its own price costs the product price.
    expect(
      priceSummary({
        ...priced,
        price: 35000,
        variants: [variant(null), variant(65000)],
      }),
    ).toEqual({ kind: "from", amount: 35000 });
    expect(
      priceSummary({ ...priced, variants: [variant(90000), variant(150000)] }),
    ).toEqual({ kind: "from", amount: 90000 });
  });

  it("is a single price when every option costs the same", () => {
    expect(
      priceSummary({
        ...priced,
        compareAtPrice: 140000,
        variants: [variant(null), variant(125000)],
      }),
    ).toEqual({ kind: "single", amount: 125000, compareAt: 140000 });
    // The "was" price belongs to the product price, not the options' one.
    expect(
      priceSummary({
        ...priced,
        compareAtPrice: 140000,
        variants: [variant(99000), variant(99000)],
      }),
    ).toEqual({ kind: "single", amount: 99000, compareAt: null });
  });
});

describe("productNotes", () => {
  const product = {
    availability: "inStock",
    leadTimeDays: 1,
    minOrderQty: 1,
  } as const;

  it("says nothing for a ready product with no minimum", () => {
    expect(productNotes(product)).toEqual([]);
  });

  it("gives made-to-order lead time, in days", () => {
    expect(
      productNotes({
        ...product,
        availability: "madeToOrder",
        leadTimeDays: 2,
      }),
    ).toEqual(["Made to order · ready in 2 days"]);
    expect(
      productNotes({
        ...product,
        availability: "madeToOrder",
        leadTimeDays: 1,
      }),
    ).toEqual(["Made to order · ready in 1 day"]);
    expect(
      productNotes({
        ...product,
        availability: "madeToOrder",
        leadTimeDays: null,
      }),
    ).toEqual(["Made to order"]);
  });

  it("says sold out", () => {
    expect(productNotes({ ...product, availability: "soldOut" })).toEqual([
      "Sold out",
    ]);
  });

  it("adds the minimum order when it is more than one", () => {
    expect(
      productNotes({
        availability: "madeToOrder",
        leadTimeDays: 14,
        minOrderQty: 50,
      }),
    ).toEqual(["Made to order · ready in 14 days", "Min. 50"]);
  });
});
