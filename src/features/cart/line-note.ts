import type { ReconciledLine } from "@/features/checkout/types";
import { formatPrice } from "@/lib/format";

/**
 * What to tell the customer about a line, or null when all is well.
 * Plain and calm: say what changed and what to do.
 */
export function lineNote(line: ReconciledLine): string | null {
  switch (line.status) {
    case "ok":
      return null;
    case "removed":
      return "No longer available.";
    case "soldOut":
      return "Sold out for now.";
    case "fillingsChanged":
      return "Some fillings you chose are not available now. Remove this and fill it again.";
    case "belowMinimum":
      return `Minimum order is ${line.details?.minOrderQty ?? 1}.`;
    case "priceChanged": {
      const was = line.seenPrice;
      return typeof was === "number"
        ? `Price updated. It was ${formatPrice(was)} each.`
        : "Price updated.";
    }
  }
}
