import { cn } from "@/lib/utils/cn";
import { MotifSvg, useSvgId } from "./motif-svg";

// One 48 × 64 tile: a pointed arch outline, open at the bottom so tiles
// stack into a quiet arcade. NEW DRAWING — not from the brand kit; pending approval.
const TILE_W = 48;
const TILE_H = 64;
const TILE_ARCH = "M8 64V28C8 18 16 11 24 6C32 11 40 18 40 28V64";

type ArchPatternProps = {
  className?: string;
};

/**
 * Faint tiled arches in gold hairline. Place inside a `relative` Section,
 * behind the content: `<ArchPattern className="absolute inset-0" />`.
 */
export function ArchPattern({ className }: ArchPatternProps) {
  const id = useSvgId("arches");

  return (
    <MotifSvg
      className={cn(
        "pointer-events-none size-full text-(--rule) opacity-20",
        className,
      )}
    >
      <defs>
        <pattern
          id={id}
          width={TILE_W}
          height={TILE_H}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={TILE_ARCH}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </MotifSvg>
  );
}
