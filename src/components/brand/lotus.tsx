import { MotifSvg, useSvgId, type MotifProps } from "./motif-svg";

// Paths extracted verbatim from public/brand/logos/ruhi-mono-maroon.svg
// (the lotus group, before its translate/scale). Do not redraw.
const SIDE_PETAL = "M96 94C62 96 30 84 6 48C38 50 66 62 90 80Z";
const INNER_PETAL = "M96 92C68 76 58 46 70 22C86 40 94 64 96 92Z";
const CENTRE_PETAL = "M100 94C80 66 84 34 100 4C116 34 120 66 100 94Z";
const BUD = "M100 -28C91 -17 91 -9 100 -2C109 -9 109 -17 100 -28Z";
const CROWN = "M86 0Q100 -12 114 0";
const MIRROR = "translate(200 0) scale(-1 1)";

/** Measured bounds of the artwork above (including the crown's stroke). */
const VIEW_BOX = [6, -28, 188, 122.25] as const;

/**
 * The gold lotus from the logo. Decorative.
 *
 * The masks cut the thin gaps between petals, as in the original; mask fills
 * are luminance values (white = keep, black = cut), not brand colours.
 */
export function Lotus(props: MotifProps) {
  const outer = useSvgId("lotus-a");
  const inner = useSvgId("lotus-b");
  const cut = {
    fill: "black",
    stroke: "black",
    strokeWidth: 9,
    strokeLinejoin: "round",
  } as const;
  const maskBox = {
    maskUnits: "userSpaceOnUse",
    x: -60,
    y: -60,
    width: 320,
    height: 220,
  } as const;

  return (
    <MotifSvg viewBox={VIEW_BOX} {...props}>
      <defs>
        <mask id={outer} {...maskBox}>
          <rect x={-60} y={-60} width={320} height={220} fill="white" />
          <path d={INNER_PETAL} {...cut} />
          <path d={INNER_PETAL} transform={MIRROR} {...cut} />
          <path d={CENTRE_PETAL} {...cut} />
        </mask>
        <mask id={inner} {...maskBox}>
          <rect x={-60} y={-60} width={320} height={220} fill="white" />
          <path d={CENTRE_PETAL} {...cut} />
        </mask>
      </defs>
      <g fill="currentColor">
        <g mask={`url(#${outer})`}>
          <path d={SIDE_PETAL} />
          <path d={SIDE_PETAL} transform={MIRROR} />
        </g>
        <g mask={`url(#${inner})`}>
          <path d={INNER_PETAL} />
          <path d={INNER_PETAL} transform={MIRROR} />
        </g>
        <path d={CENTRE_PETAL} />
        <path d={BUD} />
      </g>
      <path
        d={CROWN}
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </MotifSvg>
  );
}
