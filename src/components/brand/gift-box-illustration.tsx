import { Bloom } from "@/components/motion/bloom";
import { ArchFrame } from "./arch-frame";
import { archPath } from "./arch-path";
import { Flower } from "./botanical/flower";
import { Leaf } from "./botanical/leaf";
import { Stem } from "./botanical/stem";
import { petalPath } from "./botanical/petal-path";
import { Cashew } from "./treats/cashew";
import { Chocolate } from "./treats/chocolate";

/** The right half of the bow; the left is its mirror. */
const BOW_LOOP = "M0 0C34 -50 92 -50 86 -16C82 16 30 20 0 0Z";
const BOW_TAIL = "M2 4C20 26 34 40 46 66L30 62L22 76C16 50 8 28 -2 8Z";

/**
 * The hero's picture on pages other than home: a hand-tied gift box with a
 * tag, flowers rising behind it, in a plum arch. The flowers open once.
 */
export function GiftBoxIllustration({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="A gift box tied with a ribbon, with flowers behind it"
      data-tone="plum"
      className={className}
    >
      <ArchFrame ratio="4/5" className="w-full">
        <Bloom className="size-full">
          <svg
            viewBox="0 0 400 500"
            aria-hidden="true"
            focusable="false"
            className="block size-full"
          >
            <rect width="400" height="500" className="fill-plum" />
            <path
              d={archPath(352, 440)}
              transform="translate(24 30)"
              className="fill-none stroke-gold"
              strokeWidth={1}
            />
            <rect y="442" width="400" height="58" className="fill-maroon" />

            <Stem d="M200 290C200 240 200 200 200 150" />
            <Stem d="M190 290C170 250 136 230 106 200" wait={60} />
            <Stem d="M210 290C230 250 264 230 294 200" wait={60} />
            <Stem d="M176 290C140 280 100 276 70 266" wait={120} />
            <Stem d="M224 290C260 280 300 276 330 266" wait={120} />
            <Leaf x={200} y={226} turn={-50} length={44} wait={120} />
            <Leaf x={200} y={226} turn={50} length={44} wait={120} />
            <Leaf x={146} y={238} turn={-96} length={40} wait={180} />
            <Leaf x={254} y={238} turn={96} length={40} wait={180} />
            <Leaf x={120} y={278} turn={-40} length={36} wait={180} />
            <Leaf x={280} y={278} turn={40} length={36} wait={180} />
            <Flower
              x={102}
              y={194}
              r={44}
              petals={6}
              className="fill-cream"
              wait={180}
            />
            <Flower
              x={298}
              y={194}
              r={44}
              petals={6}
              className="fill-cream"
              wait={180}
            />
            <Flower
              x={66}
              y={264}
              r={26}
              petals={6}
              className="fill-blush"
              wait={240}
            />
            <Flower
              x={334}
              y={264}
              r={26}
              petals={6}
              className="fill-blush"
              wait={240}
            />
            <Flower
              x={200}
              y={146}
              r={74}
              petals={14}
              className="fill-blush"
              wait={120}
            />
            <Flower
              x={200}
              y={146}
              r={50}
              petals={12}
              className="fill-cream"
              wait={180}
            />
            <Flower
              x={200}
              y={146}
              r={30}
              petals={10}
              className="fill-gold"
              wait={240}
            />

            {/* The box, its lid and the ribbon. */}
            <rect
              x={96}
              y={312}
              width={208}
              height={150}
              rx={8}
              className="fill-blush"
            />
            <rect x={96} y={326} width={208} height={6} className="fill-gold" />
            <rect
              x={84}
              y={286}
              width={232}
              height={42}
              rx={8}
              className="fill-cream"
            />
            <rect
              x={186}
              y={286}
              width={28}
              height={176}
              className="fill-maroon"
            />
            {[1, -1].map((side) => (
              <g
                key={side}
                transform={`translate(200 288) scale(${side} 1)`}
                strokeWidth={1.5}
                className="fill-maroon stroke-blush"
              >
                <path d={BOW_TAIL} />
                <path d={BOW_LOOP} />
              </g>
            ))}
            <circle
              cx={200}
              cy={288}
              r={13}
              strokeWidth={1.5}
              className="fill-maroon stroke-blush"
            />
            {/* The tag, with the petal from the logo. */}
            <path
              d="M210 300C236 316 248 330 254 348"
              strokeWidth={1.5}
              className="fill-none stroke-gold"
            />
            <g transform="translate(254 348) rotate(-10)">
              <path
                d="M0 -6L18 8V62Q18 68 12 68H-12Q-18 68 -18 62V8Z"
                strokeWidth={1.5}
                className="fill-cream stroke-gold"
              />
              <circle cy={8} r={3} className="fill-gold" />
              <path
                d={petalPath(34, 9)}
                transform="translate(0 56)"
                className="fill-gold"
              />
            </g>

            <Cashew x={56} y={456} turn={10} />
            <Chocolate x={346} y={452} turn={-8} />
          </svg>
        </Bloom>
      </ArchFrame>
    </div>
  );
}
