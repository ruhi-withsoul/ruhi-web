import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const sizes = {
  display: "text-display font-extrabold",
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
  h4: "text-h4",
} as const;

type HeadingLevel = "h1" | "h2" | "h3" | "h4";

type HeadingProps = ComponentPropsWithoutRef<"h2"> & {
  /** Document level. Pick by outline, not by look. */
  as: HeadingLevel;
  /** Visual size. Defaults to the level's own size. */
  size?: keyof typeof sizes;
};

/** A Playfair heading in the section's heading colour. */
export function Heading({ as: Tag, size, className, ...props }: HeadingProps) {
  return (
    <Tag
      className={cn(
        "font-display font-bold text-balance text-(--heading)",
        sizes[size ?? Tag],
        className,
      )}
      {...props}
    />
  );
}
