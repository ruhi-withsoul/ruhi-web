import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * A placeholder shape while content loads: blush, gently pulsing (still under
 * reduced motion). Size and shape it with className; on dark tones pass a
 * softer fill, e.g. `bg-cream/15`. Hidden from assistive tech: the page's
 * <LoadingStatus> says it is loading. Children size a box the way the
 * real one is sized (padding and empty lines) instead of a guessed height.
 */
export function Skeleton({
  block = false,
  className,
  children,
}: {
  /** A box (photo, panel) with brand corners, rather than a line of text. */
  block?: boolean;
  className?: string;
  /** Invisible spacers that give the box its real height. */
  children?: ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-blush motion-safe:animate-pulse",
        block ? "rounded-brand" : "h-4 rounded-full",
        className,
      )}
    >
      {children}
    </div>
  );
}
