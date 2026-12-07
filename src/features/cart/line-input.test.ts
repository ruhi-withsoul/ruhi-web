import { describe, expect, it } from "vitest";
import { toLineInput } from "./line-input";

const addedAt = "2026-12-01T00:00:00Z";

describe("toLineInput", () => {
  it("sends ids, fillings and quantity, never when it was added", () => {
    expect(
      toLineInput({
        productId: "fyo",
        fillings: [{ id: "dates", qty: 2 }],
        qty: 3,
        addedAt,
      }),
    ).toEqual({
      productId: "fyo",
      fillings: [{ id: "dates", qty: 2 }],
      qty: 3,
    });
  });

  it("adds the price last seen for that exact line", () => {
    const line = {
      productId: "fyo",
      fillings: [{ id: "dates", qty: 1 }],
      qty: 1,
      addedAt,
    };
    expect(
      toLineInput(line, { "fyo::dates*1": 18000, "fyo:": 12000 }),
    ).toMatchObject({ seenPrice: 18000 });
    expect(toLineInput({ productId: "box", qty: 1, addedAt }, {})).toEqual({
      productId: "box",
      qty: 1,
    });
  });
});
