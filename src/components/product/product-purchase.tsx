"use client";

import { MessageCircle } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { AddToBagButton } from "@/features/cart/add-to-bag-button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import type { Product, ProductVariant } from "@/lib/cms";
import {
  selectVariant,
  variantParam,
  variantPricing,
} from "@/lib/product-display";
import { clampQuantity } from "@/lib/quantity";
import {
  buildOrderMessage,
  buildProductEnquiry,
} from "@/lib/whatsapp/messages";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";
import { Price } from "./price";
import { VariantPicker } from "./variant-picker";

/** Only what ordering needs, so the client gets a small payload. */
export type PurchasableProduct = Pick<
  Product,
  | "id"
  | "name"
  | "slug"
  | "price"
  | "compareAtPrice"
  | "priceOnRequest"
  | "variants"
  | "minOrderQty"
  | "availability"
>;

type ProductPurchaseProps = {
  product: PurchasableProduct;
  whatsappNumber: string;
  /** ?variant= from the URL, if known; else the first option. */
  variantParam: string | null;
  /** Shown between the price and the options: the short description. */
  children?: ReactNode;
};

/** Keep ?variant= in step with the choice, without a navigation. */
function writeVariantToUrl(variant: ProductVariant) {
  const url = new URL(window.location.href);
  url.searchParams.set("variant", variantParam(variant));
  // Next.js keeps useSearchParams in sync with history.replaceState.
  window.history.replaceState(window.history.state, "", url);
}

/**
 * Price, options, quantity, "Add to bag" and the WhatsApp order button. The price
 * follows the chosen option; the choice is kept in ?variant= so the URL
 * can be shared. The message is built here because quantity and option
 * live here; the format lives in lib/whatsapp/messages.
 */
export function ProductPurchase({
  product,
  whatsappNumber,
  variantParam: initialParam,
  children,
}: ProductPurchaseProps) {
  const groupName = useId();
  const [variant, setVariant] = useState(() =>
    selectVariant(product.variants, initialParam),
  );
  const [quantity, setQuantity] = useState(() =>
    clampQuantity(product.minOrderQty, product.minOrderQty),
  );
  const soldOut = product.availability === "soldOut";

  function choose(next: ProductVariant) {
    setVariant(next);
    writeVariantToUrl(next);
  }

  const orderHref = buildWhatsAppUrl(
    whatsappNumber,
    buildOrderMessage([{ product, variant, quantity }], {
      includePrices: true,
    }),
  );

  return (
    <div className="space-y-6">
      <div>
        <Price product={variantPricing(product, variant)} className="text-h3" />
        {soldOut && <p className="mt-1 text-small">Sold out for now.</p>}
      </div>

      {children}

      {product.variants.length > 0 && variant && (
        <VariantPicker
          variants={product.variants}
          value={variant.id}
          onChange={choose}
          name={groupName}
        />
      )}

      {!soldOut && (
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          min={product.minOrderQty}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {soldOut ? (
          <>
            <Button disabled className="w-full sm:w-auto">
              <MessageCircle aria-hidden="true" className="size-5" />
              Order on WhatsApp
            </Button>
            <Button
              variant="secondary"
              href={buildWhatsAppUrl(
                whatsappNumber,
                buildProductEnquiry(product),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              Ask when it’s back
            </Button>
          </>
        ) : (
          <>
            <AddToBagButton
              product={product}
              variant={variant}
              quantity={quantity}
              className="w-full sm:w-auto"
            />
            <Button
              variant="secondary"
              href={orderHref}
              target="_blank"
              rel="noopener noreferrer"
              data-order-button=""
              onClick={() =>
                track("whatsapp_product_click", {
                  productSlug: product.slug,
                  qty: quantity,
                })
              }
              className="w-full sm:w-auto"
            >
              <MessageCircle aria-hidden="true" className="size-5" />
              Order on WhatsApp
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
