import { Suspense, type ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import { staggerDelay } from "@/config/motion";
import {
  PRODUCT_SORTS,
  getProducts,
  sortProducts,
  type ProductQuery,
  type ProductSort,
} from "@/lib/cms";
import { EmptyState } from "./empty-state";
import { ListingToolbar } from "./listing-toolbar";
import { SortableProducts } from "./sortable-products";
import { SortableProductsFromUrl } from "./sortable-products-from-url";

type SortedProductsProps = {
  /** Which products (a category, or everything). */
  query: Omit<ProductQuery, "sort" | "skip" | "limit">;
  whatsappNumber: string;
  /** A filter control, beside the sort. */
  filter?: ReactNode;
};

/**
 * A listing with a sort control. One cached product read; every sort's
 * order is worked out here, and the browser picks one from ?sort=
 * (SortableProducts). No searchParams on the server, so pages stay
 * fully static and unknown category paths still get a real 404.
 */
export async function SortedProducts({
  query,
  whatsappNumber,
  filter,
}: SortedProductsProps) {
  // TODO(pagination): no listing has more than 24 items yet. When one
  // does, page here: show 24 with a "Show more" (client, over these same
  // orders) or, for big catalogues, page on the server with
  // getProducts({ sort, skip, limit }) and its `total`.
  const { items } = await getProducts(query);
  if (items.length === 0) {
    return (
      <>
        <ListingToolbar>{filter}</ListingToolbar>
        <EmptyState whatsappNumber={whatsappNumber} />
      </>
    );
  }

  const orders = Object.fromEntries(
    PRODUCT_SORTS.map((sort) => [
      sort,
      sortProducts(items, sort).map((p) => p.id),
    ]),
  ) as Record<ProductSort, string[]>;
  // Stagger by featured position: the default view, and the static HTML.
  const cards = Object.fromEntries(
    orders.featured.map((id, index) => {
      const product = items.find((p) => p.id === id);
      return [
        id,
        product && (
          <Reveal delay={staggerDelay(index)} className="h-full">
            <ProductCard product={product} headingLevel="h2" />
          </Reveal>
        ),
      ];
    }),
  );

  return (
    <Suspense
      fallback={
        <SortableProducts
          cards={cards}
          orders={orders}
          filter={filter}
          sortParam={null}
        />
      }
    >
      <SortableProductsFromUrl cards={cards} orders={orders} filter={filter} />
    </Suspense>
  );
}
