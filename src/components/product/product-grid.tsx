import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type ProductGridColumns = 3 | 4;

// Literal class names so Tailwind can see them.
const columnClass: Record<ProductGridColumns, string> = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

/**
 * `sizes` for a card image in a grid inside the default Container
 * (max 1152px, 32px gutters at lg). Two columns below lg.
 */
export const productGridImageSizes: Record<ProductGridColumns, string> = {
  3: "(min-width: 1152px) 352px, (min-width: 1024px) 33vw, 50vw",
  4: "(min-width: 1152px) 256px, (min-width: 1024px) 25vw, 50vw",
};

type ProductGridProps = {
  /** One <li> per product. */
  children: ReactNode;
  /** Columns from lg up; always two below. */
  columns?: ProductGridColumns;
  className?: string;
};

/** Layout only: the product list's columns and gaps. Shared with /shop. */
export function ProductGrid({
  children,
  columns = 4,
  className,
}: ProductGridProps) {
  return (
    <ul
      role="list"
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6",
        columnClass[columns],
        className,
      )}
    >
      {children}
    </ul>
  );
}
