import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { MotifSvg, useSvgId } from "./motif-svg";

/**
 * Pointed (mehrab) arch in objectBoundingBox units (0–1 on both axes):
 * straight sides up to a springline at 36% of the height, then two curves
 * meeting at a point. NEW DRAWING — not from the brand kit; pending approval.
 * Because the units stretch with the box, the arch looks best at 3:4 or 4:5.
 */
const ARCH = "M0 1V0.36C0 0.17 0.26 0.07 0.5 0C0.74 0.07 1 0.17 1 0.36V1Z";

type ArchFrameProps = {
  children: ReactNode;
  /** CSS aspect-ratio of the frame, e.g. "3 / 4". */
  aspectRatio?: CSSProperties["aspectRatio"];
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
  aspectRatio = "3 / 4",
  outline = false,
  className,
}: ArchFrameProps) {
  const id = useSvgId("arch");

  return (
    <div className={cn("relative", className)} style={{ aspectRatio }}>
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
