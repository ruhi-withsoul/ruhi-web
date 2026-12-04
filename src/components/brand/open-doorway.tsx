import { archPath } from "./arch-path";
import { Flower } from "./botanical/flower";
import { Leaf } from "./botanical/leaf";
import { Petal } from "./botanical/petal";
import { Stem } from "./botanical/stem";
import { RoundFloor, RoundScene } from "./round-scene";
import { SPARKLE_PATH } from "./sparkle";

// Fallen petals on the floor: [x, y, turn, fill].
const FALLEN = [
  [148, 336, 98, "fill-blush"],
  [252, 344, -84, "fill-cream"],
  [272, 330, 112, "fill-blush"],
] as const;

/**
 * A mehrab doorway with nothing behind it but light, a path leading away
 * and flowers growing on either side: for a page that isn't there.
 * Decorative.
 */
export function OpenDoorway({ className }: { className?: string }) {
  return (
    <RoundScene tone="plum" className={className}>
      <RoundFloor y={318} className="fill-maroon" />

      {/* The doorway: a blush opening with a gold hairline inset. */}
      <g transform="translate(128 112)">
        <path d={archPath(144, 206)} className="fill-blush" />
        <path
          d={archPath(120, 188)}
          transform="translate(12 14)"
          strokeWidth={1.5}
          className="fill-none stroke-gold"
        />
      </g>
      <path
        d={SPARKLE_PATH}
        transform="translate(200 206) scale(.9)"
        className="fill-gold"
      />

      {/* The path, leading out of the frame. */}
      <Stem d="M200 318C204 344 168 352 150 382" width={2} />

      {/* Left: a jasmine sprig. */}
      <Stem d="M86 318C86 286 76 262 90 222" />
      <Leaf x={86} y={290} turn={-62} length={36} wait={120} />
      <Leaf x={84} y={270} turn={56} length={32} wait={180} />
      <Flower
        x={90}
        y={214}
        r={30}
        petals={6}
        className="fill-cream"
        wait={180}
      />

      {/* Right: a smaller flower. */}
      <Stem d="M314 318C314 296 320 278 310 254" wait={60} />
      <Leaf x={314} y={296} turn={60} length={30} wait={180} />
      <Flower
        x={310}
        y={246}
        r={24}
        petals={6}
        className="fill-blush"
        wait={240}
      />

      {FALLEN.map(([x, y, turn, fill]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <Petal
            length={22}
            width={7}
            turn={turn}
            wait={300}
            className={`${fill} stroke-(--bg)`}
          />
        </g>
      ))}
    </RoundScene>
  );
}
