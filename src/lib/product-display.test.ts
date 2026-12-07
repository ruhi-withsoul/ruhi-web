import { describe, expect, it } from "vitest";
import type { FillingMenu, ProductVariant } from "@/lib/cms";
import { makeFilling, makeProduct } from "@/test/product";
import {
  leadTimeNote,
  priceSummary,
  priceText,
  productNotes,
  selectVariant,
  variantParam,
  variantPricing,
} from "./product-display";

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

  it("starts “from” the price with the cheapest filling that can be chosen", () => {
    const fillings: FillingMenu = {
      max: 3,
      options: [
        makeFilling({ id: "a", price: 6000 }),
        makeFilling({ id: "b", price: 3000, soldOut: true }),
        makeFilling({ id: "c", price: 9000 }),
      ],
    };
    const fyo = { ...priced, price: 12000, fillings };
    expect(priceSummary(fyo)).toEqual({ kind: "from", amount: 18000 });
    expect(priceText(fyo)).toBe("From ₹180");
    // Still “from” with an option chosen: the fillings are still to choose.
    expect(
      priceSummary(
        variantPricing({ ...fyo, variants: [variant(15000)] }, variant(15000)),
      ),
    ).toEqual({ kind: "from", amount: 21000 });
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

  it("leaves sold out to the photo's overlay", () => {
    expect(productNotes({ ...product, availability: "soldOut" })).toEqual([]);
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

describe("variantPricing (switching options on the product page)", () => {
  const options = [
    { id: "v1", label: "100 g", price: null, sku: null },
    { id: "v2", label: "200 g", price: 65000, sku: null },
  ];
  const pouch = {
    price: 35000,
    compareAtPrice: 40000,
    priceOnRequest: false,
    variants: options,
  };

  it("shows the product price for an option without its own", () => {
    const pricing = variantPricing(pouch, options[0] ?? null);
    expect(priceSummary(pricing)).toEqual({
      kind: "single",
      amount: 35000,
      compareAt: 40000,
    });
  });

  it("switches to the option's price, dropping the unrelated “was” price", () => {
    const pricing = variantPricing(pouch, options[1] ?? null);
    expect(priceSummary(pricing)).toEqual({
      kind: "single",
      amount: 65000,
      compareAt: null,
    });
  });

  it("never says “From” once an option is chosen", () => {
    expect(priceSummary(pouch).kind).toBe("from");
    expect(priceSummary(variantPricing(pouch, options[1] ?? null)).kind).toBe(
      "single",
    );
  });

  it("keeps price on request", () => {
    const onRequest = { ...pouch, price: null, priceOnRequest: true };
    expect(priceSummary(variantPricing(onRequest, options[1] ?? null))).toEqual(
      {
        kind: "onRequest",
      },
    );
  });
});

describe("variantParam / selectVariant", () => {
  const options = [
    { id: "v1", label: "100 g", price: null, sku: null },
    { id: "v2", label: "Large Box (Gold)", price: 65000, sku: null },
  ];

  it("turns a label into a readable URL value", () => {
    expect(variantParam({ label: "100 g" })).toBe("100-g");
    expect(variantParam({ label: "Large Box (Gold)" })).toBe("large-box-gold");
  });

  it("finds the option by label slug, then by ID", () => {
    expect(selectVariant(options, "large-box-gold")?.id).toBe("v2");
    expect(selectVariant(options, "v2")?.id).toBe("v2");
  });

  it("falls back to the first option for a missing or unknown value", () => {
    expect(selectVariant(options, null)?.id).toBe("v1");
    expect(selectVariant(options, "nope")?.id).toBe("v1");
  });

  it("is null without options", () => {
    expect(selectVariant([], "100-g")).toBeNull();
  });
});

describe("leadTimeNote", () => {
  it.each([
    ["madeToOrder", 3, "Made to order · ready in 3 days"],
    ["madeToOrder", null, "Made to order"],
    ["inStock", 1, "Ready in 1 day"],
    ["inStock", null, null],
    ["soldOut", 3, null],
  ] as const)("%s, %s days → %s", (availability, leadTimeDays, expected) => {
    expect(leadTimeNote({ availability, leadTimeDays })).toBe(expected);
  });
});

describe("priceText", () => {
  it("reads like the price on the page, without the “was” price", () => {
    expect(
      priceText(makeProduct({ price: 125000, compareAtPrice: 140000 })),
    ).toBe("₹1,250");
    expect(
      priceText(
        makeProduct({
          price: 35000,
          variants: [
            { id: "a", label: "100 g", price: null, sku: null },
            { id: "b", label: "200 g", price: 65000, sku: null },
          ],
        }),
      ),
    ).toBe("From ₹350");
    expect(priceText(makeProduct({ price: null, priceOnRequest: true }))).toBe(
      "Price on request",
    );
  });
});
