"use client";

import type { ReactNode } from "react";
import { track, type EventProperties } from "@/lib/analytics";

/** Events a link in a server component may count. */
type ClickEvent = "whatsapp_callout_click" | "enquiry_cta_click";

type TrackClicksProps<E extends ClickEvent> = {
  event: E;
  /** The event's own properties, if it has any. */
  properties?: EventProperties<E>;
  children: ReactNode;
};

/**
 * Records a click on anything inside it, so a server component's link can
 * be counted without becoming a client component. `display: contents`
 * keeps it out of the layout.
 */
export function TrackClicks<E extends ClickEvent>({
  event,
  properties,
  children,
}: TrackClicksProps<E>) {
  return (
    <span
      className="contents"
      // Checked again inside track: only the event's own fields are sent.
      onClick={() => track(event, (properties ?? {}) as EventProperties<E>)}
    >
      {children}
    </span>
  );
}
