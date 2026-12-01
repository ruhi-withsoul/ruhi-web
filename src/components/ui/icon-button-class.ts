import { cn } from "@/lib/utils/cn";

/**
 * A 44 × 44px icon control in the section's heading colour (tap target
 * ≥ 44px). For links and buttons whose only content is an icon: give each
 * one an aria-label.
 */
export function iconButtonClassName(className?: string): string {
  return cn(
    "inline-flex size-11 shrink-0 items-center justify-center rounded-brand text-(--heading)",
    "transition-colors duration-(--duration-fast) ease-brand hover:bg-(--heading)/10",
    className,
  );
}
