/**
 * Motion tokens for JS animation (the `motion` library takes seconds and
 * bezier arrays). Mirrors --duration-* and --ease-brand in globals.css;
 * tokens.test.ts keeps the two in sync.
 */
export const motionTokens = {
  duration: { fast: 0.2, base: 0.3, slow: 0.4 },
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
} as const;
