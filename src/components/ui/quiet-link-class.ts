import { cn } from "@/lib/utils/cn";

/** A quiet text link beside a main button: semibold, underlined on hover. */
export function quietLinkClassName(className?: string): string {
  return cn(
    "group inline-flex min-h-11 items-center gap-2 font-semibold text-(--heading)",
    "decoration-(color:--rule) underline-offset-8 hover:underline",
    className,
  );
}
