import { describe, expect, it } from "vitest";
import { brandColors as c } from "@/config/brand-assets";
import { contrastRatio, relativeLuminance } from "./contrast";

describe("contrastRatio", () => {
  // Reference ratios computed independently from the WCAG 2.2 formula.
  it.each([
    [c.plum, c.cream, 13.92],
    [c.maroon, c.cream, 9.94],
    [c.gold, c.plum, 5.96],
    [c.gold, c.maroon, 4.26],
    [c.gold, c.cream, 2.34],
  ])("%s on %s ≈ %d", (fg, bg, expected) => {
    expect(contrastRatio(fg, bg)).toBeCloseTo(expected, 2);
  });

  it("is 1 for identical colours and symmetric", () => {
    expect(contrastRatio(c.cream, c.cream)).toBe(1);
    expect(contrastRatio(c.plum, c.gold)).toBe(contrastRatio(c.gold, c.plum));
  });

  it("rejects malformed colours", () => {
    expect(() => relativeLuminance("red")).toThrow(TypeError);
    expect(() => relativeLuminance("722132")).toThrow(TypeError);
  });
});
