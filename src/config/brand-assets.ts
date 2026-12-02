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
   * Clear space on every side, in the same SVG units: half the height of
   * the "u" in "Ruhi" at this logo's scale. Printed, with the sizes, by
   * scripts/generate-logos.mjs, which draws the files.
   */
  clearSpace: number;
  /** Public paths per tone. */
  src: Record<LogoTone, string>;
};

const dir = "/brand/logos";

export const logoAssets: Record<LogoVariant, LogoAsset> = {
  full: {
    width: 859.2,
    height: 495.2,
    clearSpace: 108.4,
    src: {
      maroon: `${dir}/ruhi-full-maroon.svg`,
      cream: `${dir}/ruhi-full-cream.svg`,
    },
  },
  word: {
    width: 859.2,
    height: 346.8,
    clearSpace: 108.4,
    src: {
      maroon: `${dir}/ruhi-word-maroon.svg`,
      cream: `${dir}/ruhi-word-cream.svg`,
    },
  },
  mono: {
    width: 275.2,
    height: 292.8,
    clearSpace: 108.4,
    src: {
      maroon: `${dir}/ruhi-mono-maroon.svg`,
      cream: `${dir}/ruhi-mono-cream.svg`,
    },
  },
  badge: {
    width: 400,
    height: 400,
    clearSpace: 71.5,
    src: {
      // Maroon disc with cream R: reads as "maroon" on a cream ground.
      maroon: `${dir}/ruhi-mark-badge.svg`,
      // Cream disc with maroon R: for maroon/plum grounds.
      cream: `${dir}/ruhi-mark-badge-light.svg`,
    },
  },
};

/** Full and word logos must be at least this wide on screen; use mono below. */
export const LOGO_MIN_WIDTH = 80;
