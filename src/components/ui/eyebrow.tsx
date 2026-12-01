import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

type EyebrowProps = ComponentPropsWithoutRef<"p"> & {
  /** A heading level when the label titles a group (e.g. a footer column). */
  as?: "p" | "h2" | "h3";
};

/** Small caps label above a heading. Cormorant, uppercase, wide tracking. */
export function Eyebrow({ as: Tag = "p", className, ...props }: EyebrowProps) {
  return (
    <Tag
      className={cn(
        "font-body text-label font-semibold tracking-label text-(--accent-text) uppercase",
        className,
      )}
      {...props}
    />
  );
}
