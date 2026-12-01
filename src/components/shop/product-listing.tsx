import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import { ProductGrid } from "@/components/product/product-grid";
import { staggerDelay } from "@/config/motion";
import type { Product } from "@/lib/cms";
import { EmptyState } from "./empty-state";

type ProductListingProps = {
  products: readonly Product[];
  whatsappNumber: string;
  /** h2 when the cards sit straight under the page's h1. */
  headingLevel?: "h2" | "h3";
  className?: string;
};

/** A page's product cards, or a warm empty state when there are none. */
export function ProductListing({
  products,
  whatsappNumber,
  headingLevel = "h2",
  className,
}: ProductListingProps) {
  if (products.length === 0) {
    return <EmptyState whatsappNumber={whatsappNumber} />;
  }
  return (
    <ProductGrid className={className}>
      {products.map((product, index) => (
        <li key={product.id}>
          <Reveal delay={staggerDelay(index)} className="h-full">
            <ProductCard product={product} headingLevel={headingLevel} />
          </Reveal>
        </li>
      ))}
    </ProductGrid>
  );
}
