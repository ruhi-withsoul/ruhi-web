import { useId, type ReactNode, type SVGProps } from "react";
import { cn } from "@/lib/utils/cn";

export type MotifProps = {
  /** Rendered width in px; height follows the artwork's aspect ratio. Omit to size with className. */
  size?: number;
  className?: string;
};

type MotifSvgProps = MotifProps & {
  /** Artwork bounds as [minX, minY, width, height]. Omit for fill-the-box SVGs. */
  viewBox?: readonly [number, number, number, number];
  children: ReactNode;
} & Omit<SVGProps<SVGSVGElement>, "viewBox" | "children">;

/**
 * Shared base for decorative brand motifs: hidden from assistive tech, not
 * focusable, gold by default (fill/stroke use currentColor), sized by `size`.
 */
export function MotifSvg({
  size,
  viewBox,
  className,
  children,
  ...props
}: MotifSvgProps) {
  const height =
    size !== undefined && viewBox ? (size * viewBox[3]) / viewBox[2] : size;
  return (
    <svg
      viewBox={viewBox?.join(" ")}
      width={size}
      height={height}
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0 text-gold", className)}
      {...props}
    >
      {children}
    </svg>
  );
}

/**
 * A per-instance id safe to use in `url(#…)` references (mask, clipPath,
 * pattern), so repeated motifs on one page never share definitions.
 */
export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
