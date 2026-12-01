/**
 * Brand asset registry. Every file in public/brand/logos is listed here with
 * its intrinsic size (the SVG viewBox), so <Logo> can reserve the right
 * aspect ratio without loading the file. brand-assets.test.ts checks this map
 * against the files on disk.
 *
 * This is one of two files allowed to contain hex colours (with globals.css).
 */

/** Brand colours, for places CSS can't reach (e.g. `<meta name="theme-color">`). */
export const brandColors = {
  maroon: "#722132",
  gold: "#CC9B60",
  cream: "#FEF7E7",
  blush: "#F3DCCB",
  plum: "#4A1421",
} as const;

export type BrandColor = keyof typeof brandColors;

export const logoVariants = ["full", "word", "mono", "badge"] as const;
export type LogoVariant = (typeof logoVariants)[number];

/** `maroon` sits on cream/blush grounds; `cream` sits on maroon/plum grounds. */
export const logoTones = ["maroon", "cream"] as const;
export type LogoTone = (typeof logoTones)[number];

export type LogoAsset = {
  /** viewBox width, in SVG units. */
  width: number;
  /** viewBox height, in SVG units. */
  height: number;
  /**
   * Clear space on every side, in the same SVG units: the height of the "u"
   * in "Ruhi" at this logo's scale.
   *
   * Measured by rasterising the outlined "u" glyph from the wordmark: it
   * spans y 379.8 → 495.0, so u = 115.3 units (serif top to stem foot).
   * - full, word: same glyph scale → 115.3.
   * - mono: no "u"; its "R" is 223.0 tall vs 223.5 in the wordmark
   *   (scale 0.998) → 115.0.
   * - badge: its "R" is 154.8 tall (scale 0.693) → 79.9.
   */
  clearSpace: number;
  /** Public paths per tone. */
  src: Record<LogoTone, string>;
};

const dir = "/brand/logos";

export const logoAssets: Record<LogoVariant, LogoAsset> = {
  full: {
    width: 751.5,
    height: 575.5,
    clearSpace: 115.3,
    src: {
      maroon: `${dir}/ruhi-full-maroon.svg`,
      cream: `${dir}/ruhi-full-cream.svg`,
    },
  },
  word: {
    width: 674.5,
    height: 398.5,
    clearSpace: 115.3,
    src: {
      maroon: `${dir}/ruhi-word-maroon.svg`,
      cream: `${dir}/ruhi-word-cream.svg`,
    },
  },
  mono: {
    width: 352,
    height: 314.5,
    clearSpace: 115.0,
    src: {
      maroon: `${dir}/ruhi-mono-maroon.svg`,
      cream: `${dir}/ruhi-mono-cream.svg`,
    },
  },
  badge: {
    width: 400,
    height: 400,
    clearSpace: 79.9,
    src: {
      // Maroon disc with cream R: reads as "maroon" on a cream ground.
      maroon: `${dir}/ruhi-mark-badge.svg`,
      // Cream disc with maroon R: for maroon/plum grounds.
      cream: `${dir}/ruhi-mark-badge-light.svg`,
    },
  },
};

/** Full and word logos must be at least this wide on screen; use mono below. */
export const LOGO_MIN_WIDTH = 120;
