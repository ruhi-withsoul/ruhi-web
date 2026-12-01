import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** Small caps tag in a gold hairline pill, as on the brand board. */
export function Pill({
  className,
  ...props
}: ComponentPropsWithoutRef<"span">) {
  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center rounded-full border border-(--rule) px-4",
        "font-body text-label font-semibold tracking-label text-(--accent-text) uppercase",
        className,
      )}
      {...props}
    />
  );
}
