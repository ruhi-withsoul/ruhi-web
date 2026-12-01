/**
 * Motion tokens for JS animation (the `motion` library takes seconds and
 * bezier arrays). Mirrors --duration-* and --ease-brand in globals.css;
 * tokens.test.ts keeps the two in sync.
 */
export const motionTokens = {
  duration: { fast: 0.2, base: 0.3, slow: 0.4 },
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  /** Delay between siblings revealed together (≤ 60ms). */
  stagger: 0.06,
} as const;

/** Most siblings that wait their turn; later ones share the last delay. */
const MAX_STAGGERED = 6;

/** Reveal delay for the i-th of a group of siblings, in seconds. */
export function staggerDelay(index: number): number {
  return Math.min(index, MAX_STAGGERED) * motionTokens.stagger;
}
