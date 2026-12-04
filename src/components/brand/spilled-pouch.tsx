import { Flower } from "./botanical/flower";
import { Leaf } from "./botanical/leaf";
import { Petal } from "./botanical/petal";
import { Stem } from "./botanical/stem";
import { RoundFloor, RoundScene } from "./round-scene";
import { PouchFront, PouchMouth } from "./treats/pouch";

// Loose petals between the pouch and the flowers: [x, y, turn, fill].
const LOOSE = [
  [190, 336, -100, "fill-cream"],
  [72, 340, 84, "fill-blush"],
  [128, 350, 70, "fill-blush"],
] as const;

/**
 * A pouch tipped on its side with its flowers spilled on the floor: for
 * when something went wrong. Decorative.
 */
export function SpilledPouch({ className }: { className?: string }) {
  return (
    <RoundScene tone="maroon" className={className}>
      <RoundFloor y={318} className="fill-plum" />

      {/* What spilled: a trailing stem and two flowers. */}
      <Stem d="M190 264C164 270 138 266 108 280" />
      <Leaf x={156} y={268} turn={-24} length={34} wait={120} />
      <Leaf x={132} y={270} turn={-150} length={30} wait={180} />
      <Flower
        x={100}
        y={278}
        r={40}
        petals={8}
        className="fill-cream"
        wait={180}
      />
      <Flower
        x={162}
        y={298}
        r={24}
        petals={6}
        className="fill-blush"
        wait={240}
      />

      {/* The pouch, mouth to the left, lying on the floor. */}
      <g transform="translate(258 230) scale(.76) rotate(-78) translate(-200 -372)">
        <PouchMouth />
        <PouchFront />
      </g>

      {LOOSE.map(([x, y, turn, fill]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <Petal
            length={20}
            width={6}
            turn={turn}
            wait={300}
            className={`${fill} stroke-(--bg)`}
          />
        </g>
      ))}
    </RoundScene>
  );
}
