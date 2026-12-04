import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/cms";
import { productNotes } from "@/lib/product-display";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { Price } from "./price";
import { productGridImageSizes } from "./product-grid";
import { SOLD_OUT_IMAGE, SoldOutOverlay } from "./sold-out-overlay";
import { headingClassName } from "@/components/ui/heading";

type ProductCardProps = {
  product: Product;
  /** Pick by the page outline: h3 under a section's h2, h2 on /shop. */
  headingLevel?: "h2" | "h3";
  /** The image's `sizes`; defaults to a four-column grid. */
  sizes?: string;
  className?: string;
};

/**
 * A product in a grid. The name is the one link (one tab stop); its
 * ::after stretches over the card so the whole card is clickable, and the
 * card shows the focus ring. The image zooms slightly on hover, only on
 * devices that hover (Tailwind's hover variants) and never under reduced
 * motion.
 */
export function ProductCard({
  product,
  headingLevel: Title = "h3",
  sizes = productGridImageSizes[4],
  className,
}: ProductCardProps) {
  const [image] = product.images;
  const notes = productNotes(product);
  const soldOut = product.availability === "soldOut";

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-brand",
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-(--focus)",
        className,
      )}
    >
      <div className="relative aspect-4/5 overflow-hidden rounded-brand bg-blush">
        <Image
          src={image.url}
          alt={image.alt}
          fill
          sizes={sizes}
          className={cn(
            "object-cover transition-transform duration-(--duration-slow) ease-brand motion-safe:group-hover:scale-103",
            soldOut && SOLD_OUT_IMAGE,
          )}
        />
        {soldOut && <SoldOutOverlay />}
      </div>
      <Title className={headingClassName("h4", "mt-4")}>
        <Link
          href={routes.product(product.slug)}
          className="after:absolute after:inset-0 after:rounded-brand focus-visible:outline-none"
        >
          {product.name}
        </Link>
      </Title>
      {product.shortDescription && (
        <p className="mt-1 line-clamp-2 text-small">
          {product.shortDescription}
        </p>
      )}
      <Price product={product} className="mt-2" />
      {notes.length > 0 && (
        <p className="mt-1 text-small">{notes.join(" · ")}</p>
      )}
    </article>
  );
}
