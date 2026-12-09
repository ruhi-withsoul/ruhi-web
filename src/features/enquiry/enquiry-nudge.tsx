import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { TrackClicks } from "@/components/analytics/track-clicks";
import { Sparkle } from "@/components/brand/sparkle";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";

/**
 * A quiet card pointing to the enquiry: on products made in quantity, and
 * in the bag once a line reaches ENQUIRY_FROM. A blush panel with a link,
 * never in the way of ordering.
 */
export function EnquiryNudge({
  place,
  children,
  onNavigate,
  className,
}: {
  /** Where it is, for the click count. */
  place: "product" | "bag";
  /** One or two short sentences. */
  children: ReactNode;
  /** E.g. close the bag drawer. */
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <div
      data-tone="blush"
      className={cn(
        "flex gap-3 rounded-brand bg-(--bg) px-4 py-3 text-(--fg) sm:px-5",
        className,
      )}
    >
      <Sparkle size={14} className="mt-1.5" />
      <div className="min-w-0 space-y-1 text-small">
        <p>{children}</p>
        <TrackClicks event="enquiry_cta_click" properties={{ place }}>
          <Link
            href={routes.enquire}
            onClick={onNavigate}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-(--heading) underline decoration-(color:--rule) underline-offset-4"
          >
            Tell us about the day
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </TrackClicks>
      </div>
    </div>
  );
}
