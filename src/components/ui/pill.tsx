import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

type PillOptions = {
  /** Links and radios: 44px tall (tap target) with a hover state. */
  interactive?: boolean;
  /** The chosen one: solid, in the tone's button colours. */
  active?: boolean;
  className?: string;
};

/** The pill look, for links and labels that can't be a <Pill> span. */
export function pillClassName({
  interactive = false,
  active = false,
  className,
}: PillOptions = {}): string {
  return cn(
    "inline-flex items-center rounded-full border px-4 whitespace-nowrap",
    "font-body text-label font-semibold tracking-label uppercase",
    interactive
      ? "min-h-11 px-5 transition-colors duration-(--duration-fast) ease-brand"
      : "min-h-8",
    active
      ? "border-(--btn-bg) bg-(--btn-bg) text-(--btn-fg)"
      : cn(
          "border-(--rule) text-(--accent-text)",
          interactive && "hover:bg-(--heading)/10",
        ),
    className,
  );
}

/** Small caps tag in a gold hairline pill, as on the brand board. */
export function Pill({
  className,
  ...props
}: ComponentPropsWithoutRef<"span">) {
  return <span className={pillClassName({ className })} {...props} />;
}
