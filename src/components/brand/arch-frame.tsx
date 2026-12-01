import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { MotifSvg, useSvgId } from "./motif-svg";

/**
 * Pointed (mehrab) arch in objectBoundingBox units (0–1 on both axes):
 * straight sides up to a springline at 36% of the height, then two curves
 * meeting at a point. Because the units stretch with the box, the curve only
 * reads as a mehrab at 3:4 or 4:5, so those are the only ratios offered.
 */
const ARCH = "M0 1V0.36C0 0.17 0.26 0.07 0.5 0C0.74 0.07 1 0.17 1 0.36V1Z";

export type ArchRatio = "3/4" | "4/5";

// Literal class names so Tailwind can see them.
const ratioClass: Record<ArchRatio, string> = {
  "3/4": "aspect-3/4",
  "4/5": "aspect-4/5",
};

type ArchFrameProps = {
  children: ReactNode;
  /** Width / height of the frame. */
  ratio?: ArchRatio;
  /** Draw a 1px gold hairline along the arch. */
  outline?: boolean;
  className?: string;
};

/**
 * Clips its children (usually a product photo with `fill`) to a mehrab arch,
 * on a blush ground so the frame reads before the image loads.
 */
export function ArchFrame({
  children,
  ratio = "3/4",
  outline = false,
  className,
}: ArchFrameProps) {
  const id = useSvgId("arch");

  return (
    <div className={cn("relative", ratioClass[ratio], className)}>
      <MotifSvg className="absolute size-0">
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={ARCH} />
        </clipPath>
      </MotifSvg>
      <div
        className="relative size-full overflow-hidden bg-blush"
        style={{ clipPath: `url(#${id})` }}
      >
        {children}
      </div>
      {outline && (
        <MotifSvg
          viewBox={[0, 0, 1, 1]}
          preserveAspectRatio="none"
          overflow="visible"
          className="pointer-events-none absolute inset-0 size-full text-(--rule)"
        >
          <path
            d={ARCH}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </MotifSvg>
      )}
    </div>
  );
}
