import { describe, expect, it } from "vitest";
import { totalLabel } from "./total";

describe("totalLabel", () => {
  it("is the price when everything had one", () => {
    expect(totalLabel(130000, false)).toBe("₹1,300");
  });

  it("says what is still to be priced", () => {
    expect(totalLabel(130000, true)).toBe("₹1,300 + price on request");
    expect(totalLabel(130000, true, { short: true })).toBe("₹1,300 +");
    expect(totalLabel(0, true)).toBe("Price on request");
    expect(totalLabel(0, true, { short: true })).toBe("On request");
  });
});
