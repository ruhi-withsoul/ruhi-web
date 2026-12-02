import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { archPath } from "./arch-path";
import { MotifSvg, useSvgId } from "./motif-svg";

/**
 * The mehrab in objectBoundingBox units (0–1 on both axes). The units
 * stretch with the box, so only 3:4 and 4:5 are offered.
 */
const ARCH = archPath(1, 1);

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
