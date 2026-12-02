import type { VegMark as VegMarkKind } from "@/lib/cms";
import { cn } from "@/lib/utils/cn";

export const VEG_MARK_LABEL: Record<VegMarkKind, string> = {
  veg: "Vegetarian",
  nonVeg: "Non-vegetarian",
};

/**
 * The Indian food-label symbol: a square with a dot (vegetarian) or a
 * triangle (non-vegetarian), always followed by its name in words, so it
 * never relies on shape or colour alone. Drawn in the text colour (brand
 * palette), not the label's green and brown.
 */
export function VegMark({
  mark,
  className,
}: {
  mark: VegMarkKind;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="size-4 shrink-0"
        data-mark={mark}
      >
        <rect
          x="1"
          y="1"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        {mark === "veg" ? (
          <circle cx="8" cy="8" r="3.5" fill="currentColor" />
        ) : (
          <path d="M8 4 12 11.5H4Z" fill="currentColor" />
        )}
      </svg>
      {VEG_MARK_LABEL[mark]}
    </span>
  );
}
