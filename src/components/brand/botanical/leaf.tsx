import { Petal } from "./petal";

type LeafProps = {
  x: number;
  y: number;
  turn: number;
  length?: number;
  wait?: number;
};

/** A gold leaf growing from (x, y). */
export function Leaf({ x, y, turn, length = 38, wait }: LeafProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Petal
        length={length}
        width={length * 0.22}
        turn={turn}
        wait={wait}
        className="fill-gold"
      />
    </g>
  );
}
