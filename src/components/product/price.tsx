import type { Product } from "@/lib/cms";
import { formatPrice } from "@/lib/format";
import { priceSummary } from "@/lib/product-display";
import { cn } from "@/lib/utils/cn";

type PriceProps = {
  product: Pick<
    Product,
    "price" | "compareAtPrice" | "priceOnRequest" | "variants"
  > &
    Partial<Pick<Product, "fillings">>;
  className?: string;
};

/**
 * A product's price: "₹1,250", "From ₹350" when options differ or the
 * fillings are the customer's to choose, or "Price on request". A higher "was" price is struck through; screen readers hear
 * "was" before it, since they don't announce strikethrough.
 */
export function Price({ product, className }: PriceProps) {
  const summary = priceSummary(product);
  const base = cn("font-body text-body font-semibold text-(--fg)", className);

  switch (summary.kind) {
    case "onRequest":
      return <p className={base}>Price on request</p>;
    case "from":
      return <p className={base}>From {formatPrice(summary.amount)}</p>;
    case "single":
      return (
        <p className={base}>
          {formatPrice(summary.amount)}
          {summary.compareAt !== null && (
            <s className="ml-2 font-medium">
              <span className="sr-only">, was </span>
              {formatPrice(summary.compareAt)}
            </s>
          )}
        </p>
      );
  }
}
