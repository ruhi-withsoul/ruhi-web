import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The brand type scale (--text-* in globals.css). tailwind-merge only knows
 * Tailwind's default sizes, so without this it reads `text-label` as a
 * colour and drops it when a colour like `text-(--fg)` follows.
 * cn.test.ts checks this list against globals.css.
 */
export const FONT_SIZES = [
  "display",
  "h1",
  "h2",
  "h3",
  "h4",
  "body",
  "small",
  "label",
] as const;

const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: [...FONT_SIZES] }] } },
});

/**
 * Join class names conditionally and let later Tailwind classes win over
 * earlier conflicting ones (e.g. `cn("px-2", "px-4")` → `"px-4"`).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
