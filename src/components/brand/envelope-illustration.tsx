import { Bloom } from "@/components/motion/bloom";
import { ArchFrame } from "./arch-frame";
import { archPath } from "./arch-path";
import { Flower } from "./botanical/flower";
import { Leaf } from "./botanical/leaf";
import { Petal } from "./botanical/petal";
import { petalPath } from "./botanical/petal-path";
import { Stem } from "./botanical/stem";

/**
 * The Contact page's picture: an open envelope with a card and flowers, and
 * a chat bubble whose typing dots are petals, in a blush arch (so it stands
 * out on both cream and maroon). Flowers and petals open once.
 */
export function EnvelopeIllustration({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="An open envelope with a card and flowers, and a chat bubble above it"
      data-tone="blush"
      className={className}
    >
      <ArchFrame ratio="4/5" outline className="w-full">
        <Bloom className="size-full">
          <svg
            viewBox="0 0 400 500"
            aria-hidden="true"
            focusable="false"
            className="block size-full"
          >
            <rect width="400" height="500" className="fill-blush" />
            <path
              d={archPath(352, 440)}
              transform="translate(24 30)"
              className="fill-none stroke-gold"
              strokeWidth={1}
            />
            <rect y="442" width="400" height="58" className="fill-plum" />

            {/* The open flap, behind everything the envelope holds. */}
            <path
              d="M92 336L190 248Q200 240 210 248L308 336Z"
              className="fill-plum"
            />
            <Stem d="M180 340C160 290 130 260 106 222" />
            <Stem d="M220 340C240 290 270 260 294 222" />
            <Stem d="M160 340C130 320 96 312 70 296" wait={60} />
            <Stem d="M240 340C270 320 304 312 330 296" wait={60} />
            <Leaf x={142} y={276} turn={-84} length={48} wait={120} />
            <Leaf x={258} y={276} turn={84} length={48} wait={120} />
            <Leaf x={112} y={318} turn={-112} length={36} wait={180} />
            <Leaf x={288} y={318} turn={112} length={36} wait={180} />
            <Flower
              x={102}
              y={214}
              r={46}
              petals={8}
              className="fill-maroon"
              wait={120}
            />
            <Flower
              x={298}
              y={214}
              r={46}
              petals={8}
              className="fill-maroon"
              wait={120}
            />
            <Flower
              x={66}
              y={294}
              r={26}
              petals={6}
              className="fill-cream"
              wait={180}
            />
            <Flower
              x={334}
              y={294}
              r={26}
              petals={6}
              className="fill-cream"
              wait={180}
            />

            {/* The card. */}
            <rect
              x={130}
              y={244}
              width={140}
              height={150}
              rx={8}
              strokeWidth={1.5}
              className="fill-cream stroke-gold"
            />
            <path
              d="M152 274H248M152 296H248M152 318H216"
              strokeWidth={2}
              strokeLinecap="round"
              className="stroke-gold"
            />

            {/* The envelope's front, with a petal seal. */}
            <path
              d="M92 336L200 408L308 336V454Q308 462 300 462H100Q92 462 92 454Z"
              className="fill-maroon"
            />
            <path
              d="M96 460L176 392M304 460L224 392M92 336L200 408L308 336"
              strokeWidth={1.5}
              className="fill-none stroke-gold"
            />
            <circle cx={200} cy={408} r={20} className="fill-gold" />
            <path
              d={petalPath(26, 7)}
              transform="translate(200 421)"
              className="fill-maroon"
            />

            {/* The chat bubble. */}
            <path
              d="M158 104H242Q268 104 268 130V154Q268 180 242 180H196L172 206V180H158Q132 180 132 154V130Q132 104 158 104Z"
              strokeWidth={1.5}
              className="fill-cream stroke-gold"
            />
            {[168, 200, 232].map((x, i) => (
              <g key={x} transform={`translate(${x} 160)`}>
                <Petal
                  length={34}
                  width={9}
                  wait={180 + i * 120}
                  className="fill-maroon"
                />
              </g>
            ))}
          </svg>
        </Bloom>
      </ArchFrame>
    </div>
  );
}
