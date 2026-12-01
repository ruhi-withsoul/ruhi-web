import { describe, expect, it } from "vitest";
import { globalsCss, readColorTokens } from "@/test/globals-css";
import { brandColors } from "./brand-assets";
import { motionTokens } from "./motion";

describe("design tokens", () => {
  it("defines exactly the five brand colours", () => {
    const fromCss = readColorTokens();
    const fromTs = Object.fromEntries(
      Object.entries(brandColors).map(([k, v]) => [k, v.toLowerCase()]),
    );
    expect(fromCss).toEqual(fromTs);
  });

  it("resets Tailwind's default palette, radii, shadows and type scale", () => {
    for (const reset of [
      "--color-*: initial",
      "--radius-*: initial",
      "--shadow-*: initial",
      "--text-*: initial",
    ]) {
      expect(globalsCss).toContain(reset);
    }
  });

  it("keeps JS motion tokens in sync with the CSS vars", () => {
    for (const [name, seconds] of Object.entries(motionTokens.duration)) {
      expect(globalsCss).toContain(
        `--duration-${name}: ${Math.round(seconds * 1000)}ms;`,
      );
    }
    expect(globalsCss).toContain(
      `--ease-brand: cubic-bezier(${motionTokens.ease.join(", ")});`,
    );
  });

  it("keeps body text at 18px or more on mobile", () => {
    const min = /--text-body:\s*clamp\(([\d.]+)rem/.exec(globalsCss)?.[1];
    expect(Number(min) * 16).toBeGreaterThanOrEqual(18);
  });
});
