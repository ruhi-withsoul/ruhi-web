/**
 * Section tones. The colour pairs for each tone live in globals.css as
 * `[data-tone="…"]` blocks; section-tones.test.ts checks their contrast.
 */
export const sectionTones = ["cream", "blush", "maroon", "plum"] as const;
export type SectionTone = (typeof sectionTones)[number];

/** Dark grounds take cream logos and cream-on-dark buttons. */
export const isDarkTone = (tone: SectionTone): boolean =>
  tone === "maroon" || tone === "plum";
