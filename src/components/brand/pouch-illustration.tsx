import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ArchFrame } from "./arch-frame";
import { archPath } from "./arch-path";
import { Flower } from "./botanical/flower";
import { Leaf } from "./botanical/leaf";
import { LotusBloom } from "./botanical/lotus-bloom";
import { Stem } from "./botanical/stem";
import { LOTUS } from "./lotus-art";
import { Cashew } from "./treats/cashew";
import { Chocolate } from "./treats/chocolate";

function Layer({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 400 500"
      aria-hidden="true"
      focusable="false"
      className="absolute inset-0 size-full"
    >
      {children}
    </svg>
  );
}

type PouchIllustrationProps = { className?: string };

/**
 * The home hero's picture: an open thank-you pouch with
 * cashews, chocolates and flowers, in a maroon arch. Flat shapes in the five
 * brand colours. The flowers rise in once; everything else is there at once.
 */
export function PouchIllustration({ className }: PouchIllustrationProps) {
  return (
    <div
      role="img"
      data-tone="maroon"
      aria-label="An open pouch filled with cashews, chocolates and flowers"
      className={className}
    >
      <ArchFrame ratio="4/5" className="w-full">
        <Layer>
          <rect width="400" height="500" className="fill-maroon" />
          <path
            d={archPath(352, 440)}
            transform="translate(24 30)"
            className="fill-none stroke-gold"
            strokeWidth={1}
          />
          <rect y="442" width="400" height="58" className="fill-plum" />
        </Layer>

        <Reveal className="absolute inset-0">
          <Layer>
            <Stem d="M200 300C200 250 200 220 200 180" />
            <Leaf x={200} y={246} turn={-48} />
            <Leaf x={200} y={246} turn={48} />
            <Stem d="M190 300C176 260 140 240 112 214" />
            <Leaf x={150} y={246} turn={-84} />
            <Stem d="M210 300C224 260 260 240 288 214" />
            <Leaf x={250} y={246} turn={84} />
            <Stem d="M180 300C150 290 110 282 84 280" />
            <Leaf x={104} y={284} turn={-76} length={52} />
            <Stem d="M220 300C250 290 290 282 316 280" />
            <Leaf x={296} y={284} turn={76} length={52} />
            <Flower x={106} y={206} r={44} className="fill-blush" />
            <Flower x={294} y={206} r={44} className="fill-blush" />
            <LotusBloom x={200} y={196} scale={1.12} />
          </Layer>
        </Reveal>

        <Layer>
          {/* The mouth of the pouch, and what peeks out of it. */}
          <path
            d="M134 286C150 270 250 270 266 286L244 322H156Z"
            className="fill-plum"
          />
          <Flower x={148} y={268} r={26} className="fill-cream" />
          <Flower x={252} y={268} r={26} className="fill-cream" />
          <Chocolate x={180} y={270} turn={-14} />
          <Chocolate x={222} y={268} turn={12} />
          <Cashew x={200} y={284} turn={-8} scale={0.9} />
          <Cashew x={160} y={292} turn={24} scale={0.85} />
          <Cashew x={240} y={292} turn={-34} scale={0.85} />

          {/* The gathered frill, the body and its folds. */}
          <path
            d="M128 284Q140 296 152 286Q164 300 176 290Q188 304 200 292Q212 304 224 290Q236 300 248 286Q260 296 272 284C266 306 256 320 246 332H154C144 320 134 306 128 284Z"
            className="fill-cream"
          />
          <path
            d="M154 330C116 352 88 392 88 428C88 452 104 462 128 462H272C296 462 312 452 312 428C312 392 284 352 246 330Z"
            className="fill-blush"
          />
          <path
            d="M166 340C148 360 132 380 124 404M184 342C176 356 170 366 166 378M234 340C252 360 268 380 276 404M216 342C224 356 230 366 234 378"
            className="fill-none stroke-gold"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <path
            d="M158 318L152 298M180 320L177 304M200 320V306M220 320L223 304M242 318L248 298"
            className="fill-none stroke-gold"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          {/* Ribbon and bow. */}
          <path
            d="M196 334C184 356 178 366 170 384L184 378L190 390C196 372 200 354 202 336Z"
            className="fill-maroon"
          />
          <path
            d="M204 334C216 356 222 366 230 384L216 378L210 390C204 372 200 354 198 336Z"
            className="fill-maroon"
          />
          <rect
            x={149}
            y={322}
            width={102}
            height={14}
            rx={7}
            className="fill-maroon"
          />
          <path
            d="M200 329C182 306 150 306 152 326C154 346 184 348 200 329ZM200 329C218 306 250 306 248 326C246 346 216 348 200 329Z"
            className="fill-maroon stroke-blush"
            strokeWidth={1.5}
          />
          <circle
            cx={200}
            cy={329}
            r={9}
            className="fill-maroon stroke-blush"
            strokeWidth={1.5}
          />
          {/* The lotus, stamped on the cloth. */}
          <g
            transform="translate(165 402) scale(.35)"
            className="fill-gold stroke-blush"
            strokeWidth={8}
          >
            <path d={LOTUS.sidePetal} />
            <path d={LOTUS.sidePetal} transform={LOTUS.mirror} />
            <path d={LOTUS.innerPetal} />
            <path d={LOTUS.innerPetal} transform={LOTUS.mirror} />
            <path d={LOTUS.centrePetal} />
          </g>

          <Cashew x={62} y={456} turn={10} />
          <Chocolate x={338} y={452} turn={-8} />
        </Layer>
      </ArchFrame>
    </div>
  );
}
