import { describe, expect, it } from "vitest";
import { clampQuantity, MAX_QUANTITY, parseQuantity } from "./quantity";

describe("clampQuantity", () => {
  it("keeps values within the minimum order and the maximum", () => {
    expect(clampQuantity(10, 25)).toBe(25);
    expect(clampQuantity(30, 25)).toBe(30);
    expect(clampQuantity(5000, 1)).toBe(MAX_QUANTITY);
  });

  it("rounds to whole pieces", () => {
    expect(clampQuantity(2.6, 1)).toBe(3);
  });

  it("treats NaN as the minimum", () => {
    expect(clampQuantity(Number.NaN, 25)).toBe(25);
  });
});

describe("parseQuantity", () => {
  it.each([
    ["40", 25, 40],
    [" 4 0 ", 25, 40],
    ["3", 25, 25],
    ["", 25, 25],
    ["abc", 1, 1],
    ["-5", 1, 1],
    ["2.5", 1, 1],
    ["1000", 1, 999],
  ])("%j with min %i → %i", (text, min, expected) => {
    expect(parseQuantity(text, min)).toBe(expected);
  });
});
