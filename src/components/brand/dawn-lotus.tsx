import { Bloom } from "@/components/motion/bloom";
import { Leaf } from "./botanical/leaf";
import { LotusBloom } from "./botanical/lotus-bloom";
import { Stem } from "./botanical/stem";
import { useSvgId } from "./motif-svg";

const WATERLINE = 262;
const SUN = { x: 200, y: WATERLINE, r: 112 };

/** Rays fanned over the sun, shorter and longer in turn. */
const RAYS = Array.from({ length: 15 }, (_, i) => {
  const angle = (Math.PI * (i + 1)) / 16;
  const at = (r: number) =>
    `${(SUN.x - Math.cos(angle) * r).toFixed(1)} ${(SUN.y - Math.sin(angle) * r).toFixed(1)}`;
  return `M${at(SUN.r + 14)}L${at(SUN.r + (i % 2 === 0 ? 32 : 50))}`;
});

// Drawn from the middle outwards, so they spread like ripples.
const RIPPLES = [
  "M200 284H316",
  "M200 284H84",
  "M200 306H276",
  "M200 306H124",
  "M200 328H300",
  "M200 328H100",
  "M200 350H244",
  "M200 350H156",
];

/**
 * A lotus opening on still water at dawn, in a round frame: the home
 * story section's picture ("Ruhi" means "of the soul").
 * Rays and ripples draw and the petals open once it is in view.
 */
export function DawnLotus({ className }: { className?: string }) {
  const id = useSvgId("dawn");
  return (
    <div
      role="img"
      aria-label="A lotus opening on still water at dawn"
      data-tone="maroon"
      className={className}
    >
      <Bloom className="group">
        <svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          focusable="false"
          className="block w-full"
        >
          <clipPath id={id}>
            <circle cx="200" cy="200" r="198" />
          </clipPath>
          <g clipPath={`url(#${id})`}>
            <rect width="400" height="400" className="fill-maroon" />
            <circle cx={SUN.x} cy={SUN.y} r={SUN.r} className="fill-gold" />
            {RAYS.map((d, i) => (
              <Stem key={d} d={d} wait={Math.abs(i - 7) * 30} />
            ))}
            <rect
              y={WATERLINE}
              width="400"
              height={400 - WATERLINE}
              className="fill-plum"
            />
          </g>
          {RIPPLES.map((d, i) => (
            <Stem key={d} d={d} wait={Math.floor(i / 2) * 60} />
          ))}
          <Leaf x={196} y={268} turn={-82} length={104} wait={60} />
          <Leaf x={204} y={268} turn={82} length={104} wait={60} />
          <LotusBloom x={200} y={268} scale={1.7} wait={120} />
          <circle
            cx="200"
            cy="200"
            r="186"
            strokeWidth={1}
            className="fill-none stroke-gold"
          />
        </svg>
      </Bloom>
    </div>
  );
}
