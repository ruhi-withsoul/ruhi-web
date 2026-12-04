import { Eyebrow } from "@/components/ui/eyebrow";
import { cn } from "@/lib/utils/cn";
import { LotusBloom } from "./botanical/lotus-bloom";
import { RoundFloor, RoundScene } from "./round-scene";

type LotusLoaderProps = {
  /** Shown under the picture, and read out once. */
  label?: string;
  className?: string;
};

/**
 * While a page loads: a lotus on still water that slowly folds and opens
 * (`.lotus-breathe` in globals.css), until the page arrives. Appears only
 * after a short wait, so fast loads don't flash it. Still under reduced
 * motion.
 */
export function LotusLoader({
  label = "A moment, please",
  className,
}: LotusLoaderProps) {
  return (
    <div
      role="status"
      className={cn(
        "loader-appear flex flex-col items-center gap-5",
        className,
      )}
    >
      <RoundScene tone="plum" className="lotus-breathe w-28">
        <RoundFloor y={282} className="fill-maroon" />
        <path
          d="M112 308H288M150 334H250"
          strokeWidth={2}
          strokeLinecap="round"
          className="stroke-gold"
        />
        <LotusBloom x={200} y={282} scale={2.05} />
      </RoundScene>
      <Eyebrow>{label}</Eyebrow>
    </div>
  );
}
