import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";
import { globalsCss, readColorTokens, readToneVars } from "@/test/globals-css";
import { sectionTones } from "./section-tones";

const colors = readColorTokens();
const hex = (token: string | undefined): string => {
  const value = token ? colors[token] : undefined;
  if (!value) throw new Error(`Unknown colour token "${token}"`);
  return value;
};

/** [foreground var, background var, minimum ratio, why]. */
const pairs = [
  ["fg", "bg", 4.5, "body text"],
  ["accent-text", "bg", 4.5, "small accent text (eyebrows, pills)"],
  ["btn-fg", "btn-bg", 4.5, "button label"],
  ["heading", "bg", 3, "large headings"],
  ["accent-large", "bg", 3, "large accent text"],
  ["focus", "bg", 3, "focus ring (non-text)"],
] as const;

describe.each(sectionTones)("tone %s", (tone) => {
  const vars = readToneVars(tone);

  it("defines every colour var", () => {
    for (const name of [
      "bg",
      "fg",
      "heading",
      "accent-text",
      "accent-large",
      "rule",
      "btn-bg",
      "btn-fg",
      "focus",
    ]) {
      expect(vars, `--${name}`).toHaveProperty(name);
    }
  });

  it.each(pairs)("%s on %s ≥ %d:1 (%s)", (fg, bg, min) => {
    const ratio = contrastRatio(hex(vars[fg]), hex(vars[bg]));
    expect(ratio, `${vars[fg]} on ${vars[bg]}`).toBeGreaterThanOrEqual(min);
  });

  it("never uses gold as text on a light ground", () => {
    if (vars.bg !== "cream" && vars.bg !== "blush") return;
    for (const name of ["fg", "heading", "accent-text", "accent-large"]) {
      expect(vars[name], `--${name}`).not.toBe("gold");
    }
  });
});

it("uses the cream tone as the page default (:root)", () => {
  expect(globalsCss).toMatch(/:root,\s*\[data-tone="cream"\]\s*\{/);
});
