"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

type TrackClicksProps = {
  /** Only events that carry no properties. */
  event: "whatsapp_callout_click";
  children: ReactNode;
};

/**
 * Records a click on anything inside it, so a server component's link can
 * be counted without becoming a client component. `display: contents`
 * keeps it out of the layout.
 */
export function TrackClicks({ event, children }: TrackClicksProps) {
  return (
    <span className="contents" onClick={() => track(event, {})}>
      {children}
    </span>
  );
}
