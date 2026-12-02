import type { Reconciliation } from "@/features/checkout/types";
import { formatPrice } from "@/lib/format";

/** Subtotal, with the price-on-request and delivery caveats. */
export function BagTotals({
  reconciliation,
}: {
  reconciliation: Pick<Reconciliation, "subtotal" | "hasPriceOnRequest">;
}) {
  const { subtotal, hasPriceOnRequest } = reconciliation;
  const allOnRequest = hasPriceOnRequest && subtotal === 0;
  return (
    <div className="space-y-1">
      <p className="flex items-baseline justify-between gap-4 font-semibold">
        <span>Subtotal</span>
        <span data-testid="subtotal">
          {allOnRequest ? "Price on request" : formatPrice(subtotal)}
        </span>
      </p>
      {hasPriceOnRequest && !allOnRequest && (
        <p className="text-small">
          Plus the items priced on request. We will send you a quote.
        </p>
      )}
      <p className="text-small">Delivery is confirmed with you on WhatsApp.</p>
    </div>
  );
}
