"use client";

import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { ProductPurchase } from "./product-purchase";

/**
 * ProductPurchase with its option read from ?variant=. useSearchParams
 * keeps the product page static: render this inside <Suspense> with a
 * plain <ProductPurchase variantParam={null} /> as the fallback, which is
 * what the static HTML shows until the browser takes over.
 */
export function ProductPurchaseFromUrl(
  props: Omit<ComponentProps<typeof ProductPurchase>, "variantParam">,
) {
  const searchParams = useSearchParams();
  return (
    <ProductPurchase {...props} variantParam={searchParams.get("variant")} />
  );
}
