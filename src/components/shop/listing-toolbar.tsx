import type { ReactNode } from "react";

/**
 * Controls above a listing. Phones: two equal columns. From sm: each as wide
 * as a short label needs.
 */
export function ListingToolbar({ children }: { children: ReactNode }) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:gap-6 sm:*:w-56">
      {children}
    </div>
  );
}
