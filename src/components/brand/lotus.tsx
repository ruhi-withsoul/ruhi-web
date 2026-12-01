import { LOTUS } from "./lotus-art";
import { MotifSvg, useSvgId, type MotifProps } from "./motif-svg";

const {
  sidePetal: SIDE_PETAL,
  innerPetal: INNER_PETAL,
  centrePetal: CENTRE_PETAL,
  bud: BUD,
  crown: CROWN,
  mirror: MIRROR,
  viewBox: VIEW_BOX,
  maskBox: MASK_BOX,
} = LOTUS;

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
    strokeWidth: LOTUS.gapWidth,
    strokeLinejoin: "round",
  } as const;
  const maskBox = { maskUnits: "userSpaceOnUse", ...MASK_BOX } as const;

  return (
    <MotifSvg viewBox={VIEW_BOX} {...props}>
      <defs>
        <mask id={outer} {...maskBox}>
          <rect {...MASK_BOX} fill="white" />
          <path d={INNER_PETAL} {...cut} />
          <path d={INNER_PETAL} transform={MIRROR} {...cut} />
          <path d={CENTRE_PETAL} {...cut} />
        </mask>
        <mask id={inner} {...maskBox}>
          <rect {...MASK_BOX} fill="white" />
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
        strokeWidth={LOTUS.crownWidth}
        strokeLinecap="round"
      />
    </MotifSvg>
  );
}
