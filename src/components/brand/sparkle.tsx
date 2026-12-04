import { MotifSvg, type MotifProps } from "./motif-svg";

// The four-point sparkle motif, in its own centred coordinates (first drawn
// for the 2026 logo).
export const SPARKLE_PATH =
  "M0 -21.945288753799396Q2.6334346504559276 -2.6334346504559276 21.945288753799396 0Q2.6334346504559276 2.6334346504559276 0 21.945288753799396Q-2.6334346504559276 2.6334346504559276 -21.945288753799396 0Q-2.6334346504559276 -2.6334346504559276 0 -21.945288753799396Z";

const R = 21.945288753799396;

/** The four-point gold sparkle. Decorative. */
export function Sparkle(props: MotifProps) {
  return (
    <MotifSvg viewBox={[-R, -R, 2 * R, 2 * R]} {...props}>
      <path d={SPARKLE_PATH} fill="currentColor" />
    </MotifSvg>
  );
}
