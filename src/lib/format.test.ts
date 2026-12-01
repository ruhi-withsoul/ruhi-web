import { describe, expect, it } from "vitest";
import { formatPrice } from "./format";

describe("formatPrice", () => {
  it.each([
    [0, "₹0"],
    [100, "₹1"],
    [125000, "₹1,250"],
    [12500000, "₹1,25,000"],
    [125050, "₹1,250.50"],
    [1, "₹0.01"],
    [-125000, "-₹1,250"],
  ])("formats %i paise as %s", (paise, expected) => {
    expect(formatPrice(paise)).toBe(expected);
  });

  it.each([12.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects non-integer %s",
    (value) => {
      expect(() => formatPrice(value)).toThrow(RangeError);
    },
  );
});
