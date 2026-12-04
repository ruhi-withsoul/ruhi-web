import type { ClassValue } from "clsx";
import { cn } from "@/lib/utils/cn";

/**
 * The look of a full-height modal sheet (<dialog> + `useModalDialog`):
 * tone colours, a plum backdrop, and a subtle fade that reduced motion
 * turns off. Add the position and the slide's direction.
 */
export function sheetClassName(...classes: ClassValue[]): string {
  return cn(
    "fixed m-0 h-dvh max-h-none max-w-none border-0 p-0",
    "bg-(--bg) text-(--fg) backdrop:bg-plum/40",
    "opacity-0 open:opacity-100 starting:open:opacity-0",
    "transition-[opacity,translate,overlay,display] transition-discrete duration-(--duration-base) ease-brand",
    "motion-reduce:transition-none",
    ...classes,
  );
}
