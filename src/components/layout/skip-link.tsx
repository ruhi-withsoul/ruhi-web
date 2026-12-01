import { buttonClassName } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** The first thing keyboard users reach: jumps past the header to <main id="content">. */
export function SkipLink() {
  return (
    <a
      href="#content"
      className={cn(
        buttonClassName("primary"),
        "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50",
      )}
    >
      Skip to content
    </a>
  );
}
