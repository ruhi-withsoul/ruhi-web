import { describe, expect, it } from "vitest";
import type { FillingMenu } from "@/lib/cms";
import { makeFilling } from "@/test/product";
import {
  cheapestFilling,
  chosenFillingsSchema,
  fillingCount,
  fillingsKey,
  fillingsText,
  mergeFillings,
  priceFillings,
} from "./fillings";

const menu: FillingMenu = {
  max: 3,
  options: [
    makeFilling({ id: "cashew", name: "Cashews", price: 9000 }),
    makeFilling({ id: "dates", name: "Dates", price: 6000 }),
    makeFilling({ id: "card", name: "A card", price: 0 }),
    makeFilling({
      id: "pista",
      name: "Pistachios",
      price: 14000,
      soldOut: true,
    }),
  ],
};

describe("mergeFillings / fillingCount", () => {
  it("adds up repeats, drops empty ones and keeps the first order", () => {
    const merged = mergeFillings([
      { id: "dates", qty: 1 },
      { id: "cashew", qty: 1 },
      { id: "dates", qty: 1 },
      { id: "card", qty: 0 },
    ]);
    expect(merged).toEqual([
      { id: "dates", qty: 2 },
      { id: "cashew", qty: 1 },
    ]);
    expect(fillingCount(merged)).toBe(3);
  });
});

describe("fillingsKey", () => {
  it("is the same for the same fillings in any order", () => {
    expect(
      fillingsKey([
        { id: "dates", qty: 1 },
        { id: "cashew", qty: 2 },
      ]),
    ).toBe(
      fillingsKey([
        { id: "cashew", qty: 1 },
        { id: "dates", qty: 1 },
        { id: "cashew", qty: 1 },
      ]),
    );
  });

  it("differs when a quantity differs", () => {
    expect(fillingsKey([{ id: "cashew", qty: 1 }])).not.toBe(
      fillingsKey([{ id: "cashew", qty: 2 }]),
    );
  });
});

describe("priceFillings", () => {
  it("prices a choice in the menu's order", () => {
    expect(
      priceFillings(menu, [
        { id: "card", qty: 1 },
        { id: "cashew", qty: 2 },
      ]),
    ).toEqual({
      ok: true,
      total: 18000,
      fillings: [
        { id: "cashew", name: "Cashews", qty: 2, unitPrice: 9000 },
        { id: "card", name: "A card", qty: 1, unitPrice: 0 },
      ],
    });
  });

  it.each([
    ["nothing chosen", []],
    ["more than fit", [{ id: "cashew", qty: 4 }]],
    ["a sold-out filling", [{ id: "pista", qty: 1 }]],
    ["a filling no longer offered", [{ id: "gone", qty: 1 }]],
  ])("is not ok with %s", (_, chosen) => {
    expect(priceFillings(menu, chosen).ok).toBe(false);
  });

  it("still lists what is offered when not ok", () => {
    const check = priceFillings(menu, [
      { id: "gone", qty: 1 },
      { id: "dates", qty: 1 },
    ]);
    expect(check.fillings.map((f) => f.name)).toEqual(["Dates"]);
  });
});

describe("cheapestFilling", () => {
  it("is the lowest price that can be chosen", () => {
    expect(cheapestFilling(menu)).toBe(0);
    expect(
      cheapestFilling({
        max: 1,
        options: [makeFilling({ price: 14000, soldOut: true })],
      }),
    ).toBeNull();
  });
});

describe("fillingsText", () => {
  it("shows a quantity only above one", () => {
    const fillings = [
      { name: "Cashews", qty: 2 },
      { name: "Dates", qty: 1 },
    ];
    expect(fillingsText(fillings)).toBe("2 × Cashews, Dates");
    expect(fillingsText(fillings, "x")).toBe("2 x Cashews, Dates");
  });
});

describe("chosenFillingsSchema", () => {
  it("refuses an empty choice and silly quantities", () => {
    expect(chosenFillingsSchema.safeParse([]).success).toBe(false);
    expect(chosenFillingsSchema.safeParse([{ id: "a", qty: 0 }]).success).toBe(
      false,
    );
    expect(
      chosenFillingsSchema.safeParse([{ id: "a", qty: 1.5 }]).success,
    ).toBe(false);
    expect(chosenFillingsSchema.safeParse([{ id: "a", qty: 2 }]).success).toBe(
      true,
    );
  });
});
