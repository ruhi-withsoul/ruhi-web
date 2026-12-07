import { describe, expect, it } from "vitest";
import {
  box,
  favours,
  fillYourOwn,
} from "@/features/checkout/__fixtures__/products";
import { reconcileLines } from "@/features/checkout/reconcile";
import { lineNote } from "./line-note";

const note = (input: Parameters<typeof reconcileLines>[0][number]) =>
  lineNote(
    reconcileLines([input], [box, favours, fillYourOwn], "2026-12-02")
      .lines[0]!,
  );

describe("lineNote", () => {
  it("says nothing when all is well", () => {
    expect(note({ productId: "box", qty: 1 })).toBeNull();
  });
  it("names the old price", () => {
    expect(note({ productId: "box", qty: 1, seenPrice: 120000 })).toBe(
      "Price updated. It was ₹1,200 each.",
    );
    expect(note({ productId: "box", qty: 1, seenPrice: null })).toBe(
      "Price updated.",
    );
  });
  it("gives the minimum", () => {
    expect(note({ productId: "favours", qty: 5 })).toBe("Minimum order is 25.");
  });
  it("asks to fill it again when its fillings changed", () => {
    expect(
      note({ productId: "fyo", fillings: [{ id: "pista", qty: 1 }], qty: 1 }),
    ).toBe(
      "Some fillings you chose are not available now. Remove this and fill it again.",
    );
  });
  it("says when it's gone or sold out", () => {
    expect(note({ productId: "gone", qty: 1 })).toBe("No longer available.");
    expect(
      lineNote(
        reconcileLines(
          [{ productId: "box", qty: 1 }],
          [{ ...box, availability: "soldOut" }],
          "2026-12-02",
        ).lines[0]!,
      ),
    ).toBe("Sold out for now.");
  });
});
