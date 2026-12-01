/**
 * The lotus artwork, extracted verbatim from
 * public/brand/logos/ruhi-mono-maroon.svg (the lotus group, before its
 * translate/scale). Do not redraw. Shared by <Lotus> and the CMS seed's
 * placeholder images; kept import-free so Node scripts can load it.
 */
export const LOTUS = {
  sidePetal: "M96 94C62 96 30 84 6 48C38 50 66 62 90 80Z",
  innerPetal: "M96 92C68 76 58 46 70 22C86 40 94 64 96 92Z",
  centrePetal: "M100 94C80 66 84 34 100 4C116 34 120 66 100 94Z",
  bud: "M100 -28C91 -17 91 -9 100 -2C109 -9 109 -17 100 -28Z",
  crown: "M86 0Q100 -12 114 0",
  mirror: "translate(200 0) scale(-1 1)",
  /** Measured bounds (including the crown's stroke): [minX, minY, width, height]. */
  viewBox: [6, -28, 188, 122.25],
  /** Petal gap cut by the masks, and the crown stroke, in artwork units. */
  gapWidth: 9,
  crownWidth: 3,
  /** Mask region generous enough to cover the artwork. */
  maskBox: { x: -60, y: -60, width: 320, height: 220 },
} as const;
