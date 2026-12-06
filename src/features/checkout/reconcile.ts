import { lineKey } from "@/features/cart/bag-store";
import type { Product } from "@/lib/cms";
import { addDays } from "@/lib/dates";
import type {
  BagLineInput,
  LineDetails,
  LineStatus,
  OrderLine,
  ReconciledLine,
  Reconciliation,
} from "./types";

/*
 * Bag lines against the catalogue as it is now. Pure: the server action
 * fetches the products, this decides what each line is worth and whether
 * it can be ordered. The bag drawer reuses applyQuantities to update
 * totals as quantities change, without asking the server again.
 */

/** Lines with these statuses can't go into an order. */
const BLOCKING_STATUSES: ReadonlySet<LineStatus> = new Set([
  "removed",
  "soldOut",
  "belowMinimum",
]);

/** Days we need for anything, even what's ready to send. */
const MIN_LEAD_DAYS = 1;

function detailsFor(
  product: Product,
  variantId: string | undefined,
): LineDetails | null {
  const variant = variantId
    ? product.variants.find((v) => v.id === variantId)
    : null;
  // An option that no longer exists is a line we can't price.
  if (variantId && !variant) return null;
  // A product that gained options since: the customer never chose one.
  if (!variantId && product.variants.length > 0) return null;
  return {
    name: product.name,
    slug: product.slug,
    image: product.images[0],
    variantLabel: variant?.label ?? null,
    unitPrice: product.priceOnRequest
      ? null
      : (variant?.price ?? product.price),
    availability: product.availability,
    leadTimeDays: product.leadTimeDays,
    minOrderQty: product.minOrderQty,
  };
}

function statusOf(
  details: LineDetails | null,
  qty: number,
  seenPrice: number | null | undefined,
): LineStatus {
  if (!details) return "removed";
  if (details.availability === "soldOut") return "soldOut";
  if (qty < details.minOrderQty) return "belowMinimum";
  if (seenPrice !== undefined && seenPrice !== details.unitPrice) {
    return "priceChanged";
  }
  return "ok";
}

function reconcileLine(
  line: BagLineInput,
  details: LineDetails | null,
): ReconciledLine {
  const status = statusOf(details, line.qty, line.seenPrice);
  const orderable = status !== "removed" && status !== "soldOut";
  const unit = details?.unitPrice ?? null;
  return {
    key: lineKey(line),
    productId: line.productId,
    ...(line.variantId && { variantId: line.variantId }),
    qty: line.qty,
    status,
    details,
    lineTotal: orderable && unit !== null ? unit * line.qty : null,
    ...(line.seenPrice !== undefined && { seenPrice: line.seenPrice }),
  };
}

/** Totals and the earliest date, over the lines that can be ordered. */
function summarise(
  lines: ReconciledLine[],
  today: string,
): Omit<Reconciliation, "lines" | "today"> {
  let subtotal = 0;
  let hasPriceOnRequest = false;
  let leadDays = MIN_LEAD_DAYS;
  for (const line of lines) {
    if (!line.details || line.status === "soldOut") continue;
    if (line.details.unitPrice === null) hasPriceOnRequest = true;
    subtotal += line.lineTotal ?? 0;
    leadDays = Math.max(leadDays, line.details.leadTimeDays ?? MIN_LEAD_DAYS);
  }
  return {
    subtotal,
    hasPriceOnRequest,
    earliestDate: addDays(today, leadDays),
  };
}

/**
 * Each bag line with the product's current name, image, option and price,
 * and its status. `products` is whatever the CMS returned for the bag's
 * IDs; a missing one means the product is gone. `today` is YYYY-MM-DD in
 * India.
 */
export function reconcileLines(
  lines: readonly BagLineInput[],
  products: readonly Product[],
  today: string,
): Reconciliation {
  const byId = new Map(products.map((p) => [p.id, p]));
  const reconciled = lines.map((line) => {
    const product = byId.get(line.productId);
    return reconcileLine(
      line,
      product ? detailsFor(product, line.variantId) : null,
    );
  });
  return { lines: reconciled, today, ...summarise(reconciled, today) };
}

/**
 * The same reconciliation with the bag's current quantities, and without
 * lines the bag no longer has. Null if the bag has a line the
 * reconciliation hasn't seen: ask the server again.
 */
export function applyQuantities(
  reconciliation: Reconciliation,
  bag: readonly { productId: string; variantId?: string; qty: number }[],
): Reconciliation | null {
  const byKey = new Map(reconciliation.lines.map((line) => [line.key, line]));
  const lines: ReconciledLine[] = [];
  for (const item of bag) {
    const known = byKey.get(lineKey(item));
    if (!known) return null;
    lines.push(
      known.qty === item.qty
        ? known
        : reconcileLine({ ...known, qty: item.qty }, known.details),
    );
  }
  return {
    lines,
    today: reconciliation.today,
    ...summarise(lines, reconciliation.today),
  };
}

/** True if any line stops the order going ahead. */
export function hasBlockingLines(reconciliation: Reconciliation): boolean {
  return reconciliation.lines.some((line) =>
    BLOCKING_STATUSES.has(line.status),
  );
}

/** The lines as they go into an order. Call only with no blocking lines. */
export function toOrderLines(reconciliation: Reconciliation): OrderLine[] {
  return reconciliation.lines.flatMap((line) =>
    line.details
      ? [
          {
            productId: line.productId,
            variantId: line.variantId ?? null,
            name: line.details.name,
            variantLabel: line.details.variantLabel,
            qty: line.qty,
            unitPrice: line.details.unitPrice,
            lineTotal: line.lineTotal,
          },
        ]
      : [],
  );
}
