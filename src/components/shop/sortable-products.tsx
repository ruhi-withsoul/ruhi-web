"use client";

import { useState, type ReactNode } from "react";
import { ProductGrid } from "@/components/product/product-grid";
import type { ProductSort } from "@/lib/cms";
import { ListingToolbar } from "./listing-toolbar";
import { SortSelect } from "./sort-select";

export type SortableProductsProps = {
  /** Each product's card, rendered on the server, by product ID. */
  cards: Readonly<Record<string, ReactNode>>;
  /** Product IDs in each sort's order, worked out on the server. */
  orders: Readonly<Record<ProductSort, readonly string[]>>;
  /** A filter control, beside the sort. */
  filter?: ReactNode;
  /** ?sort= as found in the URL; anything unknown means "featured". */
  sortParam: string | null;
};

const DEFAULT: ProductSort = "featured";

/** Keep ?sort= in step with the choice, without a navigation. */
function writeSortToUrl(sort: ProductSort) {
  const url = new URL(window.location.href);
  if (sort === DEFAULT) url.searchParams.delete("sort");
  else url.searchParams.set("sort", sort);
  // Next.js keeps useSearchParams in sync with history.replaceState.
  window.history.replaceState(window.history.state, "", url);
}

/**
 * The filter and sort controls, and the grid. Sorting moves the server-rendered cards
 * into the chosen order in the DOM (so reading order matches what you
 * see): instant, no request, no flash, and the page stays static.
 * "Featured" is the default and keeps the URL clean.
 */
export function SortableProducts({
  cards,
  orders,
  filter,
  sortParam,
}: SortableProductsProps) {
  const [sort, setSort] = useState<ProductSort>(() =>
    sortParam && sortParam in orders ? (sortParam as ProductSort) : DEFAULT,
  );

  function change(next: ProductSort) {
    setSort(next);
    writeSortToUrl(next);
  }

  const ids = orders[sort];
  return (
    <>
      <ListingToolbar>
        {filter}
        {ids.length > 1 && (
          <SortSelect value={sort} onChange={change} className="sm:ml-auto" />
        )}
      </ListingToolbar>
      <ProductGrid className="mt-8">
        {ids.map((id) => (
          <li key={id}>{cards[id]}</li>
        ))}
      </ProductGrid>
    </>
  );
}
