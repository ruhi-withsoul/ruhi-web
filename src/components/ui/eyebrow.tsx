import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** Small caps label above a heading. Cormorant, uppercase, wide tracking. */
export function Eyebrow({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  return (
    <p
      className={cn(
        "font-body text-label font-semibold tracking-label text-(--accent-text) uppercase",
        className,
      )}
      {...props}
    />
  );
}
