import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** One term and its value in a desk card's list, value on the right. */
export function DeskFact({
  term,
  strong = false,
  children,
}: {
  term: string;
  /** Needs attention: in the accent colour. */
  strong?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-small">{term}</dt>
      <dd
        className={cn(
          "min-w-0 text-right break-words",
          strong && "font-semibold text-(--accent-text)",
        )}
      >
        {children}
      </dd>
    </div>
  );
}
