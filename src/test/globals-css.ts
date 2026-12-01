import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Test helper: read tokens straight from globals.css, the source of truth. */
const css = readFileSync(
  fileURLToPath(new URL("../app/globals.css", import.meta.url)),
  "utf8",
);

export const globalsCss = css;

/** Brand colour tokens as lowercase hex, keyed by name (`maroon`, `gold`, …). */
export function readColorTokens(): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const [, name, hex] of css.matchAll(
    /--color-([a-z]+):\s*(#[0-9a-f]{6});/gi,
  )) {
    if (name && hex) tokens[name] = hex.toLowerCase();
  }
  return tokens;
}

/**
 * Custom properties declared in the rule for `[data-tone="<tone>"]`,
 * resolved to the colour token they point at: `{ bg: "cream", fg: "plum" }`.
 */
export function readToneVars(tone: string): Record<string, string> {
  const block = new RegExp(
    String.raw`\[data-tone="${tone}"\]\s*\{([^}]*)\}`,
  ).exec(css)?.[1];
  if (!block) throw new Error(`No [data-tone="${tone}"] block in globals.css`);
  const vars: Record<string, string> = {};
  for (const [, name, token] of block.matchAll(
    /--([a-z-]+):\s*var\(--color-([a-z]+)\);/g,
  )) {
    if (name && token) vars[name] = token;
  }
  return vars;
}
