// Brand guardrail (CI): fail if code hard-codes what the tokens own.
// - Hex colours in src/**/*.{ts,tsx}, except the two token files.
// - Shadow and gradient utilities anywhere in src/**/*.{ts,tsx} (docs/agents/brand.md).
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const srcDir = join(root, "src");

// Only these may spell out colour values.
const HEX_ALLOWED = new Set([
  "src/app/globals.css",
  "src/config/brand-assets.ts",
]);

const rules = [
  {
    name: "hex colour (use a Tailwind token, e.g. text-maroon)",
    pattern: /(?<![&\w])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi,
    skip: (file) => HEX_ALLOWED.has(file),
  },
  {
    name: "shadow utility (the brand uses no shadows)",
    pattern: /\b(?:inset-|drop-|text-)?shadow-[\w[(][\w-]*/g,
  },
  {
    name: "gradient utility (the brand uses no gradients)",
    pattern: /\bbg-(?:linear|radial|conic|gradient)-/g,
  },
];

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (/\.(ts|tsx)$/.test(entry.name)) yield path;
  }
}

const problems = [];
for (const path of walk(srcDir)) {
  const file = relative(root, path);
  const lines = readFileSync(path, "utf8").split("\n");
  for (const rule of rules) {
    if (rule.skip?.(file)) continue;
    lines.forEach((line, i) => {
      for (const match of line.matchAll(rule.pattern)) {
        problems.push(`${file}:${i + 1}  ${match[0]}  — ${rule.name}`);
      }
    });
  }
}

if (problems.length > 0) {
  console.error(`Brand check failed:\n${problems.join("\n")}`);
  process.exit(1);
}
console.log("Brand check passed.");
