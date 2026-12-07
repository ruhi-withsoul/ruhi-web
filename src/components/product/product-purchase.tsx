"use client";

import { useId, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { AddToBagButton } from "@/features/cart/add-to-bag-button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import type { Product, ProductVariant } from "@/lib/cms";
import { type ChosenFilling, priceFillings } from "@/lib/fillings";
import { formatPrice } from "@/lib/format";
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
import { FillingPicker } from "./filling-picker";
import { Price } from "./price";
import { VariantPicker } from "./variant-picker";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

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
  | "fillings"
  | "minOrderQty"
  | "availability"
>;

const CHOOSE_A_FILLING = "Choose at least one filling first.";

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
 * Price, options, fillings, quantity, "Add to bag" and the WhatsApp order
 * button. The price follows the chosen option; the choice is kept in
 * ?variant= so the URL can be shared. For a fill-your-own product, the
 * price for one adds up as fillings are chosen (the same sums the server
 * uses, lib/fillings; the bag shows the server's). The message is built
 * here because quantity, option and fillings live here; the format lives
 * in lib/whatsapp/messages.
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
  const [chosen, setChosen] = useState<ChosenFilling[]>([]);
  const soldOut = product.availability === "soldOut";

  const base = product.priceOnRequest
    ? null
    : (variant?.price ?? product.price);
  const filled = product.fillings
    ? priceFillings(product.fillings, chosen)
    : null;
  const unitPrice = base === null ? null : base + (filled?.total ?? 0);

  function choose(next: ProductVariant) {
    setVariant(next);
    writeVariantToUrl(next);
  }

  const orderHref = buildWhatsAppUrl(
    whatsappNumber,
    buildOrderMessage(
      [{ product, variant, fillings: filled?.fillings, quantity }],
      { includePrices: true },
    ),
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

      {product.fillings && !soldOut && (
        <div className="space-y-3">
          <FillingPicker
            menu={product.fillings}
            value={chosen}
            onChange={setChosen}
          />
          {filled && filled.fillings.length > 0 && unitPrice !== null && (
            <p className="text-small" data-fill-total="">
              <span className="font-semibold text-(--fg)">
                Comes to {formatPrice(unitPrice)} each
              </span>
              {base !== null &&
                ` (${formatPrice(base)} and ${formatPrice(filled.total)} of fillings)`}
              . Your bag confirms the price.
            </p>
          )}
        </div>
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
          <WhatsAppButton
            href={buildWhatsAppUrl(
              whatsappNumber,
              buildProductEnquiry(product),
            )}
            className="w-full sm:w-auto"
          >
            Ask when it’s back
          </WhatsAppButton>
        ) : (
          <>
            <AddToBagButton
              product={product}
              variant={variant}
              fillings={product.fillings ? chosen : undefined}
              unitPrice={unitPrice}
              blocked={filled && !filled.ok ? CHOOSE_A_FILLING : undefined}
              quantity={quantity}
              className="w-full sm:w-auto"
            />
            <WhatsAppButton
              variant="secondary"
              href={orderHref}
              data-order-button=""
              onClick={() =>
                track("whatsapp_product_click", {
                  productSlug: product.slug,
                  qty: quantity,
                })
              }
              className="w-full sm:w-auto"
            >
              Order on WhatsApp
            </WhatsAppButton>
          </>
        )}
      </div>
    </div>
  );
}
