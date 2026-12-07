"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClassName } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils/cn";
import type { Product, ProductVariant } from "@/lib/cms";
import type { ChosenFilling } from "@/lib/fillings";
import { bagStore } from "./bag";
import { lineKey, MAX_LINES } from "./bag-store";
import { drawerStore } from "./drawer-store";
import { readSeenPrices, rememberSeenPrices } from "./seen-prices";

/** How long the button says "Added · View bag". */
const ADDED_MS = 4000;

const ADDED_MESSAGE = "Added to bag";
const BAG_FULL_MESSAGE = `Your bag holds up to ${MAX_LINES} different things. For a larger order, message us on WhatsApp.`;

type AddToBagButtonProps = {
  product: Pick<Product, "id" | "slug" | "minOrderQty">;
  variant: Pick<ProductVariant, "id"> | null;
  /** A fill-your-own product: what goes in one. */
  fillings?: readonly ChosenFilling[];
  /**
   * Paise for one as the customer sees it (null: price on request), kept
   * only to tell them later if it changes. Never used to price.
   */
  unitPrice: number | null;
  /** Why it can't be added yet; pressing it says so instead of adding. */
  blocked?: string;
  quantity: number;
  className?: string;
};

/**
 * Adds the chosen option, fillings and quantity to the bag. For a few
 * seconds after, it reads "Added · View bag" and opens the bag when
 * pressed; a live region says "Added to bag". Sold-out products never get
 * this button.
 */
export function AddToBagButton({
  product,
  variant,
  fillings,
  unitPrice,
  blocked,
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
    if (blocked) {
      setAnnouncement("");
      requestAnimationFrame(() => setAnnouncement(blocked));
      return;
    }
    // Pressed before the stored bag was read: read it first, or it would
    // overwrite this line when it loads.
    if (!bagStore.persist.hasHydrated()) await bagStore.persist.rehydrate();

    const ref = {
      productId: product.id,
      ...(variant && { variantId: variant.id }),
      ...(fillings?.length && { fillings: [...fillings] }),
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
      rememberSeenPrices(
        { [key]: unitPrice },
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
        aria-disabled={blocked ? true : undefined}
        // Still focusable and pressable (it says why), but reads as resting.
        className={buttonClassName(
          "primary",
          cn(blocked && "opacity-50", className),
        )}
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
      {(announcement === BAG_FULL_MESSAGE ||
        (blocked && announcement === blocked)) && (
        <p className="w-full text-small">{announcement}</p>
      )}
    </>
  );
}
