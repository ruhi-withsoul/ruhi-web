import type { CSSProperties } from "react";

type StemProps = {
  d: string;
  /** Ms to wait before drawing, inside a <Bloom>. */
  wait?: number;
  width?: number;
  cap?: "round" | "butt";
};

/** A gold line. Draws itself from its start inside a <Bloom>. */
export function Stem({ d, wait = 0, width = 2.5, cap = "round" }: StemProps) {
  return (
    <path
      d={d}
      pathLength={1}
      strokeWidth={width}
      strokeLinecap={cap}
      style={{ "--wait": `${wait}ms` } as CSSProperties}
      className="stem fill-none stroke-gold"
    />
  );
}
