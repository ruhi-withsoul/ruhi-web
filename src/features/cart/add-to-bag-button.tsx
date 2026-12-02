"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClassName } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import type { Product, ProductVariant } from "@/lib/cms";
import { bagStore } from "./bag";
import { lineKey, MAX_LINES } from "./bag-store";
import { drawerStore } from "./drawer-store";
import { readSeenPrices, rememberSeenPrices } from "./seen-prices";

/** How long the button says "Added · View bag". */
export const ADDED_MS = 4000;

export const ADDED_MESSAGE = "Added to bag";
export const BAG_FULL_MESSAGE = `Your bag holds up to ${MAX_LINES} different things. For a larger order, message us on WhatsApp.`;

type AddToBagButtonProps = {
  product: Pick<
    Product,
    "id" | "slug" | "price" | "priceOnRequest" | "minOrderQty" | "availability"
  >;
  variant: Pick<ProductVariant, "id" | "price"> | null;
  quantity: number;
  className?: string;
};

/**
 * Adds the chosen option and quantity to the bag. For a few seconds after,
 * it reads "Added · View bag" and opens the bag when pressed; a live
 * region says "Added to bag". Sold-out products never get this button.
 */
export function AddToBagButton({
  product,
  variant,
  quantity,
  className,
}: AddToBagButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const [added, setAdded] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), ADDED_MS);
    return () => clearTimeout(timer);
  }, [added]);

  async function add() {
    if (added) {
      drawerStore.getState().show(button.current);
      return;
    }
    // Pressed before the stored bag was read: read it first, or it would
    // overwrite this line when it loads.
    if (!bagStore.persist.hasHydrated()) await bagStore.persist.rehydrate();

    const ref = {
      productId: product.id,
      ...(variant && { variantId: variant.id }),
    };
    const key = lineKey(ref);
    const { lines, add: addLine } = bagStore.getState();
    if (lines.length >= MAX_LINES && !lines.some((l) => lineKey(l) === key)) {
      setAnnouncement(BAG_FULL_MESSAGE);
      return;
    }
    addLine({ ...ref, qty: quantity, minOrderQty: product.minOrderQty });
    track("add_to_bag", { productSlug: product.slug, qty: quantity });

    // The price they saw when adding, to tell them later if it changes.
    if (!(key in readSeenPrices())) {
      const unit = product.priceOnRequest
        ? null
        : (variant?.price ?? product.price);
      rememberSeenPrices(
        { [key]: unit },
        bagStore.getState().lines.map(lineKey),
      );
    }
    setAdded(true);
    // Re-set so a second add is announced again.
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(ADDED_MESSAGE));
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={add}
        data-added={added ? "" : undefined}
        className={buttonClassName("primary", className)}
      >
        {added ? (
          <>
            <Check aria-hidden="true" className="size-5" />
            Added · View bag
          </>
        ) : (
          <>
            <ShoppingBag aria-hidden="true" className="size-5" />
            Add to bag
          </>
        )}
      </button>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {announcement === BAG_FULL_MESSAGE && (
        <p className="w-full text-small">{BAG_FULL_MESSAGE}</p>
      )}
    </>
  );
}
