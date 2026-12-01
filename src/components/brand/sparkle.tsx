import { MotifSvg, type MotifProps } from "./motif-svg";

// Extracted verbatim from public/brand/logos/ruhi-word-maroon.svg (the
// four-point sparkle, in its own centred coordinates). Do not redraw.
const SPARKLE =
  "M0 -21.945288753799396Q2.6334346504559276 -2.6334346504559276 21.945288753799396 0Q2.6334346504559276 2.6334346504559276 0 21.945288753799396Q-2.6334346504559276 2.6334346504559276 -21.945288753799396 0Q-2.6334346504559276 -2.6334346504559276 0 -21.945288753799396Z";

const R = 21.945288753799396;

/** The four-point gold sparkle from the logo. Decorative. */
export function Sparkle(props: MotifProps) {
  return (
    <MotifSvg viewBox={[-R, -R, 2 * R, 2 * R]} {...props}>
      <path d={SPARKLE} fill="currentColor" />
    </MotifSvg>
  );
}
