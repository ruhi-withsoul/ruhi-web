import { describe, expect, it } from "vitest";
import { logoDimensions } from "./logo";

describe("logoDimensions", () => {
  it("derives height from width using the viewBox ratio", () => {
    // full is 859.2 × 495.2
    expect(logoDimensions("full", { width: 300 })).toMatchObject({
      width: 300,
      height: 173,
    });
  });

  it("derives width from height", () => {
    // word is 859.2 × 346.8
    expect(logoDimensions("word", { height: 40 })).toMatchObject({
      width: 99,
      height: 40,
    });
  });

  it("scales clear space with the rendered height", () => {
    // word: half the u = 108.4 of 346.8 → 31.3% of the height
    expect(logoDimensions("word", { height: 100 }).padding).toBe(31);
    // badge: 71.5 of 400 → 17.9%
    expect(logoDimensions("badge", { width: 200 }).padding).toBe(36);
  });
});
