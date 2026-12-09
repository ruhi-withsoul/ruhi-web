import type { Reconciliation } from "@/features/checkout/types";
import { EnquiryNudge } from "@/features/enquiry/enquiry-nudge";
import { ENQUIRY_FROM } from "@/lib/enquiry-options";

/**
 * Once a line in the bag reaches ENQUIRY_FROM, point to the enquiry: for
 * that many, we would rather talk it through. Nothing otherwise. The bag
 * still works as it is.
 */
export function BulkNudge({
  reconciliation,
  onNavigate,
  className,
}: {
  reconciliation: Reconciliation;
  onNavigate?: () => void;
  className?: string;
}) {
  if (!reconciliation.lines.some((line) => line.qty >= ENQUIRY_FROM)) {
    return null;
  }
  return (
    <EnquiryNudge place="bag" onNavigate={onNavigate} className={className}>
      Ordering {ENQUIRY_FROM} or more for a wedding or a big day? An enquiry
      lets us suggest fillings and wrapping, and quote for the whole lot.
    </EnquiryNudge>
  );
}
