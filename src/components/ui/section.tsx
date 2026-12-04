import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/utils/cn";
import type { SectionTone } from "./section-tones";

/** Vertical space presets, so pages stay in step. */
const spaces = {
  /** A page's main band: room above and below. */
  page: "py-20 sm:py-28",
  /** Carries on from the band above (e.g. a listing header): room below. */
  end: "pb-20 sm:pb-28",
  /** Follows the band above with a gap, then room below. */
  "after-header": "pt-12 pb-20 sm:pt-16 sm:pb-28",
} as const;

type SectionProps<T extends ElementType> = {
  tone?: SectionTone;
  space?: keyof typeof spaces;
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/**
 * A full-width band with one colour tone. Sets --bg, --fg, --heading,
 * --accent-text, --rule, … (see globals.css) so everything inside picks the
 * right colours without knowing which tone it is on.
 */
export function Section<T extends ElementType = "section">({
  tone = "cream",
  space,
  as,
  className,
  ...props
}: SectionProps<T>) {
  const Component: ElementType = as ?? "section";
  return (
    <Component
      data-tone={tone}
      className={cn("bg-(--bg) text-(--fg)", space && spaces[space], className)}
      {...props}
    />
  );
}
