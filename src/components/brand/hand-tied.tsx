import { Bloom } from "@/components/motion/bloom";
import { Flower } from "./botanical/flower";
import { Leaf } from "./botanical/leaf";
import { Petal } from "./botanical/petal";
import { Stem } from "./botanical/stem";
import { Cashew } from "./treats/cashew";
import { Chocolate } from "./treats/chocolate";

/**
 * A box being tied, seen from above, in a round frame: the story section's
 * picture on pages other than home. The ribbon draws around the box and the
 * bow opens once it is in view.
 */
export function HandTied({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="A box tied by hand with ribbon, with cashews, chocolates and flowers around it"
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
          <circle cx="200" cy="200" r="198" className="fill-maroon" />
          <circle
            cx="200"
            cy="200"
            r="186"
            strokeWidth={1}
            className="fill-none stroke-gold"
          />

          {/* The spool, and the ribbon running from it to the box. */}
          <Stem d="M92 284C120 330 170 340 190 290" width={5} />
          <circle cx="84" cy="266" r="34" className="fill-gold" />
          <circle cx="84" cy="266" r="25" className="fill-blush" />
          <circle cx="84" cy="266" r="9" className="fill-maroon" />

          {/* A card, with lines for your words. */}
          <g transform="translate(290 112) rotate(14)">
            <rect
              x={-42}
              y={-30}
              width={84}
              height={60}
              rx={6}
              className="fill-cream"
            />
            <path
              d="M-28 -12H28M-28 2H28M-28 16H6"
              strokeWidth={2}
              strokeLinecap="round"
              className="stroke-gold"
            />
          </g>

          <Leaf x={118} y={124} turn={-74} length={64} wait={120} />
          <Leaf x={118} y={124} turn={-10} length={64} wait={120} />
          <Leaf x={286} y={282} turn={74} length={64} wait={180} />
          <Leaf x={286} y={282} turn={150} length={64} wait={180} />
          <Flower
            x={112}
            y={118}
            r={42}
            petals={8}
            className="fill-blush"
            wait={180}
          />
          <Flower
            x={292}
            y={286}
            r={38}
            petals={6}
            className="fill-cream"
            wait={240}
          />
          <Cashew x={200} y={62} turn={-16} />
          <Cashew x={340} y={196} turn={60} scale={0.9} />
          <Cashew x={232} y={346} turn={20} />
          <Chocolate x={52} y={196} turn={-16} />
          <Chocolate x={164} y={354} turn={12} />

          <g transform="translate(200 200) rotate(-12)">
            <rect
              x={-82}
              y={-82}
              width={164}
              height={164}
              rx={10}
              className="fill-cream"
            />
            <rect
              x={-74}
              y={-74}
              width={148}
              height={148}
              rx={6}
              strokeWidth={1}
              className="fill-none stroke-gold"
            />
            <Stem d="M-82 0H82" width={16} cap="butt" />
            <Stem d="M0 -82V82" width={16} cap="butt" wait={120} />
            {[-118, -62, 62, 118].map((turn) => (
              <Petal
                key={turn}
                length={Math.abs(turn) < 90 ? 70 : 52}
                width={Math.abs(turn) < 90 ? 20 : 9}
                turn={turn}
                wait={240}
                className="fill-gold stroke-maroon"
              />
            ))}
            <circle
              r={10}
              strokeWidth={1.5}
              className="fill-gold stroke-maroon"
            />
          </g>
        </svg>
      </Bloom>
    </div>
  );
}
