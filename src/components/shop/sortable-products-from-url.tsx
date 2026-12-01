"use client";

import { useSearchParams } from "next/navigation";
import {
  SortableProducts,
  type SortableProductsProps,
} from "./sortable-products";

/**
 * SortableProducts with its sort read from ?sort=. Render inside
 * <Suspense> with `<SortableProducts sortParam={null} />` as the fallback:
 * the static HTML shows "featured", and the browser applies ?sort= once
 * it takes over.
 */
export function SortableProductsFromUrl(
  props: Omit<SortableProductsProps, "sortParam">,
) {
  return (
    <SortableProducts {...props} sortParam={useSearchParams().get("sort")} />
  );
}
