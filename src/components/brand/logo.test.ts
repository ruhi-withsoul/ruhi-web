import { describe, expect, it } from "vitest";
import { logoDimensions } from "./logo";

describe("logoDimensions", () => {
  it("derives height from width using the viewBox ratio", () => {
    // full is 751.5 × 575.5
    expect(logoDimensions("full", { width: 300 })).toMatchObject({
      width: 300,
      height: 230,
    });
  });

  it("derives width from height", () => {
    // word is 674.5 × 398.5
    expect(logoDimensions("word", { height: 40 })).toMatchObject({
      width: 68,
      height: 40,
    });
  });

  it("scales clear space with the rendered height", () => {
    // word: u = 115.3 of 398.5 → 28.9% of the height
    expect(logoDimensions("word", { height: 100 }).padding).toBe(29);
    // badge: 79.9 of 400 → 20%
    expect(logoDimensions("badge", { width: 200 }).padding).toBe(40);
  });
});
