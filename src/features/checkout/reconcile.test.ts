import { describe, expect, it } from "vitest";
import {
  box,
  catalogue,
  favours,
  pouch,
  soldOutBox,
} from "./__fixtures__/products";
import {
  applyQuantities,
  hasBlockingLines,
  reconcileLines,
  toOrderLines,
} from "./reconcile";

const TODAY = "2026-12-02";

describe("reconcileLines", () => {
  it("prices ok lines with current names, options and totals", () => {
    const result = reconcileLines(
      [
        { productId: "box", qty: 2 },
        { productId: "pouch", variantId: "200g", qty: 3 },
        { productId: "pouch", variantId: "100g", qty: 1 },
      ],
      catalogue,
      TODAY,
    );
    expect(result.lines.map((l) => [l.status, l.lineTotal])).toEqual([
      ["ok", 250000],
      ["ok", 195000],
      ["ok", 35000],
    ]);
    expect(result.lines[1]?.details).toMatchObject({
      name: "Cashew Thank-you Pouch",
      variantLabel: "200 g",
      unitPrice: 65000,
      image: pouch.images[0],
    });
    expect(result.subtotal).toBe(480000);
    expect(result.hasPriceOnRequest).toBe(false);
    expect(result.today).toBe(TODAY);
    expect(result.earliestDate).toBe("2026-12-03");
  });

  it("flags a changed price against what the customer saw", () => {
    const [line] = reconcileLines(
      [{ productId: "box", qty: 1, seenPrice: 120000 }],
      catalogue,
      TODAY,
    ).lines;
    expect(line).toMatchObject({
      status: "priceChanged",
      seenPrice: 120000,
      lineTotal: 125000,
    });
    // Same price, or never seen: ok.
    expect(
      reconcileLines(
        [{ productId: "box", qty: 1, seenPrice: 125000 }],
        catalogue,
        TODAY,
      ).lines[0]?.status,
    ).toBe("ok");
  });

  it("treats a price that moved to 'on request' as changed", () => {
    const [line] = reconcileLines(
      [{ productId: "favours", qty: 25, seenPrice: 9000 }],
      catalogue,
      TODAY,
    ).lines;
    expect(line?.status).toBe("priceChanged");
  });

  it("marks sold out and leaves it out of the subtotal", () => {
    const result = reconcileLines(
      [
        { productId: "box", qty: 1 },
        { productId: soldOutBox.id, qty: 1 },
      ],
      catalogue,
      TODAY,
    );
    expect(result.lines[1]).toMatchObject({
      status: "soldOut",
      lineTotal: null,
    });
    expect(result.subtotal).toBe(125000);
    expect(hasBlockingLines(result)).toBe(true);
  });

  it("marks removed products and options", () => {
    const result = reconcileLines(
      [
        { productId: "gone", qty: 1 },
        { productId: "pouch", variantId: "500g", qty: 1 },
        // Gained options since it was added: no option was chosen.
        { productId: "pouch", qty: 1 },
      ],
      catalogue,
      TODAY,
    );
    expect(result.lines.map((l) => [l.status, l.details])).toEqual([
      ["removed", null],
      ["removed", null],
      ["removed", null],
    ]);
    expect(result.subtotal).toBe(0);
  });

  it("marks lines under the minimum order", () => {
    const [line] = reconcileLines(
      [{ productId: "favours", qty: 10 }],
      catalogue,
      TODAY,
    ).lines;
    expect(line?.status).toBe("belowMinimum");
  });

  it("puts a status priority: sold out over minimum over price change", () => {
    const soldOutLow = reconcileLines(
      [{ productId: soldOutBox.id, qty: 1, seenPrice: 1 }],
      [{ ...soldOutBox, minOrderQty: 5 }],
      TODAY,
    ).lines[0];
    expect(soldOutLow?.status).toBe("soldOut");
    const lowChanged = reconcileLines(
      [{ productId: "favours", qty: 1, seenPrice: 1 }],
      catalogue,
      TODAY,
    ).lines[0];
    expect(lowChanged?.status).toBe("belowMinimum");
  });

  it("counts price on request apart from the subtotal", () => {
    const result = reconcileLines(
      [
        { productId: "box", qty: 1 },
        { productId: "favours", qty: 30 },
      ],
      catalogue,
      TODAY,
    );
    expect(result.lines[1]?.lineTotal).toBeNull();
    expect(result.subtotal).toBe(125000);
    expect(result.hasPriceOnRequest).toBe(true);
  });

  it("sets the earliest date by the longest lead time (at least 1 day)", () => {
    const of = (ids: string[]) =>
      reconcileLines(
        ids.map((productId) => ({ productId, qty: 30 })),
        catalogue,
        TODAY,
      ).earliestDate;
    expect(of([])).toBe("2026-12-03");
    expect(of(["box"])).toBe("2026-12-03");
    expect(of(["box", "favours"])).toBe("2026-12-12");
    // Sold-out and removed lines don't push the date out.
    expect(of(["box", soldOutBox.id, "gone"])).toBe("2026-12-03");
    // No lead time set: one day.
    expect(
      reconcileLines(
        [{ productId: "x", qty: 1 }],
        [{ ...box, id: "x", leadTimeDays: null }],
        TODAY,
      ).earliestDate,
    ).toBe("2026-12-03");
  });
});

describe("applyQuantities", () => {
  const base = reconcileLines(
    [
      { productId: "box", qty: 1 },
      { productId: "favours", qty: 25 },
    ],
    catalogue,
    TODAY,
  );

  it("updates totals and statuses for new quantities", () => {
    const next = applyQuantities(base, [
      { productId: "box", qty: 3 },
      { productId: "favours", qty: 10 },
    ]);
    expect(next?.lines.map((l) => [l.qty, l.status, l.lineTotal])).toEqual([
      [3, "ok", 375000],
      [10, "belowMinimum", null],
    ]);
    expect(next?.subtotal).toBe(375000);
  });

  it("drops lines removed from the bag and recomputes the date", () => {
    const next = applyQuantities(base, [{ productId: "box", qty: 1 }]);
    expect(next?.lines).toHaveLength(1);
    expect(next?.earliestDate).toBe("2026-12-03");
    expect(next?.hasPriceOnRequest).toBe(false);
  });

  it("asks for the server again when the bag has a new line", () => {
    expect(
      applyQuantities(base, [
        { productId: "pouch", variantId: "100g", qty: 1 },
      ]),
    ).toBeNull();
  });
});

describe("toOrderLines", () => {
  it("keeps what the order needs", () => {
    const result = reconcileLines(
      [
        { productId: "pouch", variantId: "200g", qty: 2 },
        { productId: favours.id, qty: 25 },
      ],
      catalogue,
      TODAY,
    );
    expect(toOrderLines(result)).toEqual([
      {
        productId: "pouch",
        variantId: "200g",
        name: "Cashew Thank-you Pouch",
        variantLabel: "200 g",
        fillings: null,
        qty: 2,
        unitPrice: 65000,
        lineTotal: 130000,
      },
      {
        productId: favours.id,
        variantId: null,
        name: "Wedding Favour Pouch",
        variantLabel: null,
        fillings: null,
        qty: 25,
        unitPrice: null,
        lineTotal: null,
      },
    ]);
  });

  it("keeps the fillings of a fill-your-own line", () => {
    const result = reconcileLines(
      [{ productId: "fyo", fillings: [{ id: "dates", qty: 1 }], qty: 2 }],
      catalogue,
      TODAY,
    );
    expect(toOrderLines(result)).toEqual([
      expect.objectContaining({
        name: "Fill-your-own Pouch",
        fillings: [{ id: "dates", name: "Dates", qty: 1, unitPrice: 6000 }],
        unitPrice: 18000,
        lineTotal: 36000,
      }),
    ]);
  });
});

describe("reconcileLines · fill your own", () => {
  const line = (fillings?: { id: string; qty: number }[]) =>
    reconcileLines(
      [{ productId: "fyo", ...(fillings && { fillings }), qty: 2 }],
      catalogue,
      TODAY,
    );

  it("prices the pouch and its fillings, in the menu's order", () => {
    const result = line([
      { id: "dates", qty: 1 },
      { id: "cashew", qty: 2 },
    ]);
    const [reconciled] = result.lines;
    expect(reconciled?.status).toBe("ok");
    // ₹120 + 2 × ₹90 + ₹60 = ₹360 each.
    expect(reconciled?.details?.unitPrice).toBe(36000);
    expect(reconciled?.lineTotal).toBe(72000);
    expect(reconciled?.details?.fillings?.map((f) => f.name)).toEqual([
      "Roasted cashews",
      "Dates",
    ]);
    expect(reconciled?.fillings).toEqual([
      { id: "dates", qty: 1 },
      { id: "cashew", qty: 2 },
    ]);
    expect(reconciled?.key).toBe("fyo::cashew*2,dates*1");
    expect(result.subtotal).toBe(72000);
  });

  it.each([
    ["a sold-out filling", [{ id: "pista", qty: 1 }]],
    ["one no longer offered", [{ id: "gone", qty: 1 }]],
    ["more than fit", [{ id: "cashew", qty: 4 }]],
    ["no fillings at all", undefined],
  ])("blocks %s, unpriced and out of the subtotal", (_, fillings) => {
    const result = line(fillings);
    expect(result.lines[0]?.status).toBe("fillingsChanged");
    expect(result.lines[0]?.lineTotal).toBeNull();
    expect(result.subtotal).toBe(0);
    expect(hasBlockingLines(result)).toBe(true);
  });

  it("blocks fillings sent for a product that no longer takes them", () => {
    const result = reconcileLines(
      [{ productId: "box", fillings: [{ id: "dates", qty: 1 }], qty: 1 }],
      catalogue,
      TODAY,
    );
    expect(result.lines[0]?.status).toBe("fillingsChanged");
  });

  it("flags a price change against the price seen with the fillings", () => {
    const seen = (seenPrice: number) =>
      reconcileLines(
        [
          {
            productId: "fyo",
            fillings: [{ id: "dates", qty: 1 }],
            qty: 1,
            seenPrice,
          },
        ],
        catalogue,
        TODAY,
      ).lines[0]?.status;
    expect(seen(18000)).toBe("ok");
    expect(seen(12000)).toBe("priceChanged");
  });

  it("keeps a blocked line blocked when its quantity changes", () => {
    const result = line([{ id: "pista", qty: 1 }]);
    const applied = applyQuantities(result, [
      { productId: "fyo", fillings: [{ id: "pista", qty: 1 }], qty: 5 },
    ]);
    expect(applied?.lines[0]?.status).toBe("fillingsChanged");
    expect(applied?.lines[0]?.qty).toBe(5);
  });
});
