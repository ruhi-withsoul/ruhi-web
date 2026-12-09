import { describe, expect, it } from "vitest";
import {
  BUDGETS,
  PIECES,
  estimateTotal,
  formatEstimate,
  labelOf,
  valuesOf,
} from "./enquiry-options";

describe("estimateTotal", () => {
  it("multiplies the low ends and the high ends", () => {
    // 200–350 pieces at ₹100–200 each.
    expect(estimateTotal("200-350", "100-200")).toEqual({
      min: 200 * 100_00,
      max: 350 * 200_00,
    });
  });

  it("leaves an open end open", () => {
    expect(estimateTotal("500+", "100-200")).toEqual({
      min: 500 * 100_00,
      max: null,
    });
    expect(estimateTotal("50-100", "under-100")).toEqual({
      min: null,
      max: 100 * 100_00,
    });
    expect(estimateTotal("50-100", "500+")).toEqual({
      min: 50 * 500_00,
      max: null,
    });
  });

  it("gives nothing it can't stand behind", () => {
    expect(estimateTotal("200-350", "unsure")).toBeNull();
    // Under ₹100 each, but no upper count: both ends open.
    expect(estimateTotal("500+", "under-100")).toBeNull();
  });

  it("works in whole paise for every pair", () => {
    for (const pieces of valuesOf(PIECES)) {
      for (const budget of valuesOf(BUDGETS)) {
        const range = estimateTotal(pieces, budget);
        for (const end of [range?.min, range?.max]) {
          if (end != null) expect(Number.isInteger(end)).toBe(true);
        }
      }
    }
  });
});

describe("formatEstimate", () => {
  it("says a range, a floor or a ceiling", () => {
    expect(formatEstimate({ min: 20_000_00, max: 70_000_00 })).toBe(
      "₹20,000 – ₹70,000",
    );
    expect(formatEstimate({ min: 2_50_000_00, max: null })).toBe(
      "from ₹2,50,000",
    );
    expect(formatEstimate({ min: null, max: 10_000_00 })).toBe("up to ₹10,000");
  });
});

describe("labelOf", () => {
  it("finds the label for a value", () => {
    expect(labelOf(PIECES, "500+")).toBe("500 or more");
  });
});
