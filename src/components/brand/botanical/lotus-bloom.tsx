import { Petal } from "./petal";

type LotusBloomProps = {
  x: number;
  y: number;
  scale: number;
  /** Ms to wait before opening, inside a <Bloom>. */
  wait?: number;
};

// Back to front: [turn, length, width, fill].
const PETALS = [
  [-72, 70, 15, "fill-blush"],
  [72, 70, 15, "fill-blush"],
  [-46, 78, 17, "fill-blush"],
  [46, 78, 17, "fill-blush"],
  [-22, 84, 18, "fill-cream"],
  [22, 84, 18, "fill-cream"],
  [0, 88, 19, "fill-cream"],
] as const;

/** A lotus seen from the side. Petal gaps take the tone's ground (--bg). */
export function LotusBloom({ x, y, scale, wait = 0 }: LotusBloomProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {PETALS.map(([turn, length, width, fill]) => (
        <Petal
          key={turn}
          length={length}
          width={width}
          turn={turn}
          wait={wait}
          className={`${fill} stroke-(--bg)`}
        />
      ))}
      <Petal length={32} width={8} wait={wait} className="fill-gold" />
    </g>
  );
}
