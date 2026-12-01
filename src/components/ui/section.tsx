import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/utils/cn";
import type { SectionTone } from "./section-tones";

type SectionProps<T extends ElementType> = {
  tone?: SectionTone;
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/**
 * A full-width band with one colour tone. Sets --bg, --fg, --heading,
 * --accent-text, --rule, … (see globals.css) so everything inside picks the
 * right colours without knowing which tone it is on.
 */
export function Section<T extends ElementType = "section">({
  tone = "cream",
  as,
  className,
  ...props
}: SectionProps<T>) {
  const Component: ElementType = as ?? "section";
  return (
    <Component
      data-tone={tone}
      className={cn("bg-(--bg) text-(--fg)", className)}
      {...props}
    />
  );
}
