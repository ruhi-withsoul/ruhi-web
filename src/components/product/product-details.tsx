import type { ReactNode } from "react";
import { Sparkle } from "@/components/brand/sparkle";
import { Heading } from "@/components/ui/heading";
import { RichText } from "@/components/ui/rich-text";
import type { Product } from "@/lib/cms";
import { leadTimeNote } from "@/lib/product-display";
import { cn } from "@/lib/utils/cn";
import { FoodDetails } from "./food-details";

/** Shown when a product can carry names or a message. */
export const CUSTOMISABLE_NOTE =
  "Names or a short message can be added. Tell us when you order.";

type ProductDetailsProps = {
  product: Pick<
    Product,
    | "description"
    | "contents"
    | "availability"
    | "leadTimeDays"
    | "customisable"
    | "food"
    | "countryOfOrigin"
  >;
  /** From Site settings, e.g. "We deliver across Kochi and Thrissur." */
  deliveryNote: string;
  /** From Site settings; shown with food details once filled in. */
  fssaiNumber: string | null;
  className?: string;
};

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <Heading as="h2" size="h4" className="mb-3">
        {title}
      </Heading>
      {children}
    </section>
  );
}

/** Below the order button: description, what's inside, and practical notes. */
export function ProductDetails({
  product,
  deliveryNote,
  fssaiNumber,
  className,
}: ProductDetailsProps) {
  const notes = [
    leadTimeNote(product),
    product.customisable ? CUSTOMISABLE_NOTE : null,
    deliveryNote,
    `Country of origin: ${product.countryOfOrigin}`,
  ].filter((note): note is string => Boolean(note));

  return (
    <div className={cn("space-y-8 border-t border-(--rule) pt-8", className)}>
      {product.description && product.description.length > 0 && (
        <Block title="Details">
          <RichText content={product.description} />
        </Block>
      )}
      {product.contents.length > 0 && (
        <Block title="What’s inside">
          <ul role="list" className="space-y-2">
            {product.contents.map((line) => (
              <li key={line} className="flex items-baseline gap-3">
                <Sparkle size={12} className="shrink-0 translate-y-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}
      <Block title="Good to know">
        <ul role="list" className="space-y-2">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </Block>
      {product.food && (
        <FoodDetails
          food={product.food}
          countryOfOrigin={product.countryOfOrigin}
          fssaiNumber={fssaiNumber}
        />
      )}
    </div>
  );
}
