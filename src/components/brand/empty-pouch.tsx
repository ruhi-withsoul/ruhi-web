import { Bloom } from "@/components/motion/bloom";
import { cn } from "@/lib/utils/cn";
import { Flower } from "./botanical/flower";
import { Leaf } from "./botanical/leaf";
import { Stem } from "./botanical/stem";
import { PouchFront, PouchMouth } from "./treats/pouch";

/**
 * An open, empty pouch with one small flower starting, in a round frame:
 * for an empty bag, an empty listing and the like. Decorative.
 */
export function EmptyPouch({ className }: { className?: string }) {
  return (
    <Bloom className={cn("w-40", className)}>
      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        focusable="false"
        data-tone="maroon"
        className="block w-full"
      >
        <circle cx="200" cy="200" r="198" className="fill-maroon" />
        <circle
          cx="200"
          cy="200"
          r="186"
          strokeWidth={1}
          className="fill-none stroke-gold"
        />
        <g transform="translate(40 -42) scale(.8)">
          <Stem d="M200 310C200 270 192 240 200 196" />
          <Leaf x={197} y={252} turn={-58} length={44} wait={120} />
          <Leaf x={196} y={262} turn={58} length={44} wait={120} />
          <Flower
            x={200}
            y={178}
            r={44}
            petals={8}
            className="fill-cream"
            wait={180}
          />
          <PouchMouth />
          <PouchFront />
        </g>
      </svg>
    </Bloom>
  );
}
