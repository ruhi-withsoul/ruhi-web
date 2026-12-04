import type { ReactNode } from "react";
import { Flower } from "./flower";
import { Leaf } from "./leaf";
import { LotusBloom } from "./lotus-bloom";
import { Stem } from "./stem";

// Three plants on a 300 × 360 sheet, each growing from the bottom edge.
const LOTUS_PLANT = (
  <>
    <Stem d="M150 362C150 310 150 260 150 206" />
    <Stem d="M150 362C140 320 96 300 64 262" />
    <Stem d="M150 362C160 330 206 318 238 284" />
    <Leaf x={150} y={318} turn={-58} length={62} wait={120} />
    <Leaf x={150} y={318} turn={58} length={62} wait={120} />
    <Flower x={60} y={254} r={30} className="fill-blush" wait={180} />
    <Flower x={242} y={276} r={26} className="fill-cream" wait={240} />
    <LotusBloom x={150} y={212} scale={1.7} wait={120} />
  </>
);

const MARIGOLD_PLANT = (
  <>
    <Stem d="M150 362C150 300 150 240 150 140" />
    <Stem d="M150 362C136 310 92 280 66 228" />
    <Stem d="M150 362C164 320 210 300 236 250" />
    <Leaf x={150} y={268} turn={-52} length={56} wait={120} />
    <Leaf x={150} y={268} turn={52} length={56} wait={120} />
    <Leaf x={104} y={290} turn={-80} length={44} wait={180} />
    <Leaf x={198} y={304} turn={80} length={44} wait={180} />
    <Flower
      x={64}
      y={220}
      r={46}
      petals={10}
      className="fill-blush"
      wait={180}
    />
    <Flower
      x={238}
      y={242}
      r={42}
      petals={10}
      className="fill-cream"
      wait={240}
    />
    <Flower
      x={150}
      y={112}
      r={96}
      petals={14}
      className="fill-blush"
      wait={120}
    />
    <Flower
      x={150}
      y={112}
      r={66}
      petals={12}
      className="fill-cream"
      wait={180}
    />
    <Flower
      x={150}
      y={112}
      r={40}
      petals={10}
      className="fill-gold"
      wait={240}
    />
  </>
);

const JASMINE_PLANT = (
  <>
    <Stem d="M150 362C150 270 110 180 190 64" />
    <Stem d="M148 330C120 270 60 250 48 170" />
    <Stem d="M142 280C190 260 240 250 254 194" />
    <Leaf x={136} y={236} turn={-64} length={54} wait={120} />
    <Leaf x={150} y={150} turn={-46} length={50} wait={180} />
    <Leaf x={146} y={322} turn={70} length={54} wait={120} />
    <Leaf x={98} y={264} turn={-96} length={46} wait={180} />
    <Leaf x={211} y={250} turn={104} length={44} wait={180} />
    <Flower
      x={192}
      y={62}
      r={50}
      petals={6}
      className="fill-cream"
      wait={180}
    />
    <Flower
      x={48}
      y={166}
      r={42}
      petals={6}
      className="fill-cream"
      wait={180}
    />
    <Flower
      x={256}
      y={188}
      r={40}
      petals={6}
      className="fill-blush"
      wait={240}
    />
    <Flower
      x={140}
      y={190}
      r={36}
      petals={6}
      className="fill-blush"
      wait={240}
    />
  </>
);

const PLANTS: readonly ReactNode[] = [
  LOTUS_PLANT,
  MARIGOLD_PLANT,
  JASMINE_PLANT,
];

type BotanicalProps = {
  /** Which plant; any number, they take turns. */
  index: number;
  className?: string;
};

/**
 * A decorative flowering plant in flat brand colours, for dark tones
 * (maroon, plum). Wrap it in <Bloom> to let it grow.
 */
export function Botanical({ index, className }: BotanicalProps) {
  return (
    <svg
      viewBox="0 0 300 360"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PLANTS[index % PLANTS.length]}
    </svg>
  );
}
