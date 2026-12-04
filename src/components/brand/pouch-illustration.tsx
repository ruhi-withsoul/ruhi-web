import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ArchFrame } from "./arch-frame";
import { archPath } from "./arch-path";
import { Flower } from "./botanical/flower";
import { Leaf } from "./botanical/leaf";
import { LotusBloom } from "./botanical/lotus-bloom";
import { Stem } from "./botanical/stem";
import { Cashew } from "./treats/cashew";
import { Chocolate } from "./treats/chocolate";
import { PouchFront, PouchMouth } from "./treats/pouch";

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
          <PouchMouth />
          <Flower x={148} y={268} r={26} className="fill-cream" />
          <Flower x={252} y={268} r={26} className="fill-cream" />
          <Chocolate x={180} y={270} turn={-14} />
          <Chocolate x={222} y={268} turn={12} />
          <Cashew x={200} y={284} turn={-8} scale={0.9} />
          <Cashew x={160} y={292} turn={24} scale={0.85} />
          <Cashew x={240} y={292} turn={-34} scale={0.85} />

          <PouchFront />

          <Cashew x={62} y={456} turn={10} />
          <Chocolate x={338} y={452} turn={-8} />
        </Layer>
      </ArchFrame>
    </div>
  );
}
