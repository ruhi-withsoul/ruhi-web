import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import { ProductGrid } from "@/components/product/product-grid";
import { Container } from "@/components/ui/container";
import { staggerDelay } from "@/config/motion";
import type { ProductGridSource } from "@/lib/cms";
import { routes } from "@/lib/routes";
import { SectionIntro } from "./section-intro";
import type { SectionProps } from "./types";

/** Where "View all" goes: the full list the grid is a slice of. */
export function viewAllHref(source: ProductGridSource): string {
  switch (source.kind) {
    case "featured":
      return routes.shop;
    case "category":
      return routes.category(source.path);
    case "collection":
      return routes.collection(source.slug);
  }
}

/** A row of product cards. SectionRenderer leaves it out when empty. */
export function ProductGridSection({
  section,
  headingId,
}: SectionProps<"productGrid">) {
  const { eyebrow, heading, source, products } = section;

  return (
    <Container>
      <Reveal>
        <SectionIntro
          eyebrow={eyebrow}
          heading={heading}
          headingId={headingId}
          action={
            <Link
              href={viewAllHref(source)}
              className="inline-flex min-h-11 items-center gap-2 font-body text-label font-semibold tracking-label text-(--accent-text) uppercase underline-offset-4 hover:underline"
            >
              View all
              {/* "View all" alone is ambiguous between sections. */}
              <span className="sr-only">: {heading}</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          }
        />
      </Reveal>
      <ProductGrid className="mt-10">
        {products.map((product, index) => (
          <li key={product.id}>
            <Reveal delay={staggerDelay(index)} className="h-full">
              <ProductCard product={product} />
            </Reveal>
          </li>
        ))}
      </ProductGrid>
    </Container>
  );
}
