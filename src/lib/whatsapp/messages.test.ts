import { describe, expect, it } from "vitest";
import { makeProduct } from "@/test/product";
import {
  buildEnquiryMessage,
  buildOrderMessage,
  buildProductEnquiry,
  formatOrderLine,
  lineTotal,
  shorten,
  type EnquiryMessage,
} from "./messages";
import { buildWhatsAppUrl } from "./url";

// NEXT_PUBLIC_SITE_URL is http://localhost:3000 under Vitest.
const SITE = "http://localhost:3000";

const box = makeProduct(); // The Ruhi Box, ₹1,250
const pouch = makeProduct({
  name: "Cashew Thank-you Pouch",
  slug: "cashew-thank-you-pouch",
  price: 35000,
  variants: [
    { id: "a", label: "100 g", price: null, sku: null },
    { id: "b", label: "200 g", price: 65000, sku: null },
  ],
});
const favours = makeProduct({
  name: "Wedding Favour Pouch",
  slug: "wedding-favour-pouch",
  price: null,
  priceOnRequest: true,
  minOrderQty: 25,
});

describe("formatOrderLine", () => {
  it("names the product, quantity and absolute URL", () => {
    expect(formatOrderLine({ product: box, quantity: 2 })).toBe(
      `• The Ruhi Box × 2\n${SITE}/products/the-ruhi-box`,
    );
  });

  it("adds the option after a comma", () => {
    expect(
      formatOrderLine({
        product: pouch,
        variant: pouch.variants[1],
        quantity: 3,
      }),
    ).toBe(
      `• Cashew Thank-you Pouch, 200 g × 3\n${SITE}/products/cashew-thank-you-pouch`,
    );
  });

  it("adds the line total when asked, using the option's own price", () => {
    expect(
      formatOrderLine(
        { product: pouch, variant: pouch.variants[1], quantity: 2 },
        { includePrice: true },
      ),
    ).toContain("× 2 — ₹1,300");
    // An option without a price costs the product price.
    expect(
      formatOrderLine(
        { product: pouch, variant: pouch.variants[0], quantity: 2 },
        { includePrice: true },
      ),
    ).toContain("× 2 — ₹700");
  });

  it("never shows a price for price on request", () => {
    const line = formatOrderLine(
      { product: favours, quantity: 25 },
      { includePrice: true },
    );
    expect(line).toBe(
      `• Wedding Favour Pouch × 25\n${SITE}/products/wedding-favour-pouch`,
    );
    expect(line).not.toMatch(/₹|—/);
  });

  it("lists the fillings under a fill-your-own line, priced in", () => {
    const pouch = makeProduct({
      name: "Fill-your-own Pouch",
      slug: "fill-your-own-pouch",
      price: 12000,
    });
    expect(
      formatOrderLine(
        {
          product: pouch,
          fillings: [
            { name: "Roasted cashews", qty: 2, unitPrice: 9000 },
            { name: "Dates", qty: 1, unitPrice: 6000 },
          ],
          quantity: 2,
        },
        { includePrice: true },
      ),
    ).toBe(
      `• Fill-your-own Pouch × 2 — ₹720\n  with 2 × Roasted cashews, Dates\n${SITE}/products/fill-your-own-pouch`,
    );
  });

  it.each([0, -1, 1.5, Number.NaN])("refuses quantity %s", (qty) => {
    expect(() => formatOrderLine({ product: box, quantity: qty })).toThrow(
      RangeError,
    );
  });
});

describe("lineTotal", () => {
  it("multiplies the unit price", () => {
    expect(lineTotal({ product: box, quantity: 3 })).toBe(375000);
  });
  it("is null for price on request", () => {
    expect(lineTotal({ product: favours, quantity: 25 })).toBeNull();
  });
});

describe("buildOrderMessage", () => {
  it("has exactly the agreed shape", () => {
    expect(buildOrderMessage([{ product: box, quantity: 1 }])).toBe(
      [
        "Hello Ruhi, I would like to order:",
        "• The Ruhi Box × 1",
        `${SITE}/products/the-ruhi-box`,
        "Needed by:",
        "Delivery city:",
      ].join("\n"),
    );
  });

  it("lists several lines in order (the Phase 6 cart)", () => {
    const message = buildOrderMessage(
      [
        { product: pouch, variant: pouch.variants[1], quantity: 2 },
        { product: favours, quantity: 30 },
      ],
      { includePrices: true },
    );
    expect(message.split("\n")).toEqual([
      "Hello Ruhi, I would like to order:",
      "• Cashew Thank-you Pouch, 200 g × 2 — ₹1,300",
      `${SITE}/products/cashew-thank-you-pouch`,
      "• Wedding Favour Pouch × 30",
      `${SITE}/products/wedding-favour-pouch`,
      "Needed by:",
      "Delivery city:",
    ]);
  });

  it("refuses an empty order", () => {
    expect(() => buildOrderMessage([])).toThrow(RangeError);
  });

  it("survives URL encoding intact (•, ×, ₹, —, newlines)", () => {
    const message = buildOrderMessage(
      [{ product: pouch, variant: pouch.variants[1], quantity: 2 }],
      { includePrices: true },
    );
    const url = new URL(buildWhatsAppUrl("919812345678", message));
    expect(url.searchParams.get("text")).toBe(message);
    // Encoded, not raw: no literal spaces or newlines in the href.
    expect(url.href).not.toMatch(/[\s•×₹]/);
    expect(url.search).toContain("%0A"); // newline
    expect(url.search).toContain("%C3%97"); // ×
  });
});

describe("buildProductEnquiry", () => {
  it("asks if a sold-out product will be back", () => {
    expect(
      buildProductEnquiry(
        makeProduct({
          name: "Rose and Chocolate Box",
          availability: "soldOut",
        }),
      ),
    ).toBe(
      "Hello Ruhi, I am interested in Rose and Chocolate Box. Will it be available again?",
    );
  });
});

describe("shorten", () => {
  it("leaves short text alone", () => {
    expect(shorten("The Ruhi Box", 20)).toBe("The Ruhi Box");
  });
  it("cuts on code points, counting the ellipsis, without a trailing space", () => {
    expect(shorten("The Ruhi Box", 9)).toBe("The Ruhi…");
    expect(shorten("The Ruhi Box", 10, "...")).toBe("The Ruh...");
    expect(shorten("₹₹₹₹", 3)).toBe("₹₹…");
  });
});

describe("buildEnquiryMessage", () => {
  const enquiry: EnquiryMessage = {
    ref: "ENQ-7K3M",
    occasion: "wedding",
    eventDate: "2027-02-14",
    pieces: "200-350",
    budget: "100-200",
    packaging: "pouch",
    extras: ["venue", "tags"],
    theme: "Ivory and gold",
    customerName: "Anjali Menon",
    town: "Thrissur",
    pincode: "680001",
    note: "Mostly family from Kochi.",
  };

  it("writes out the whole enquiry", () => {
    expect(buildEnquiryMessage(enquiry)).toBe(
      [
        "Hello Ruhi, I would like to ask about favours for a wedding.",
        "Date: 14 Feb 2027",
        "How many: 200 – 350",
        "Budget for each: ₹100 – 200 (about ₹20,000 – ₹70,000 in all)",
        "Packaging: Pouches",
        "Also: Name or monogram tags, Delivery to the venue",
        "Colours or theme: Ivory and gold",
        "Name: Anjali Menon",
        "Delivery: Thrissur, 680001",
        "Note: Mostly family from Kochi.",
        "Ref: ENQ-7K3M",
      ].join("\n"),
    );
  });

  it("leaves out what wasn't given, and says an open date plainly", () => {
    const message = buildEnquiryMessage({
      ...enquiry,
      occasion: "other",
      eventDate: null,
      budget: "unsure",
      extras: [],
      theme: " ",
      note: "",
    });
    expect(message).toContain("favours for a special occasion.");
    expect(message).toContain("Date: not fixed yet");
    expect(message).toContain("Budget for each: Not sure yet\n");
    expect(message).not.toContain("Also:");
    expect(message).not.toContain("Colours or theme:");
    expect(message).not.toContain("Note:");
  });

  it("shortens the note when asked", () => {
    expect(buildEnquiryMessage(enquiry, { maxNoteLength: 10 })).toContain(
      "Note: Mostly fa…",
    );
    expect(buildEnquiryMessage(enquiry, { maxNoteLength: 0 })).not.toContain(
      "Note:",
    );
  });
});
