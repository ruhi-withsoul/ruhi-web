"use client";

import { useInView } from "motion/react";
import { useRef, type ReactNode } from "react";

type BloomProps = { children: ReactNode; className?: string };

/**
 * Lets the botanical drawing inside it grow, once, when scrolled into view:
 * stems draw and petals open. The motion itself is CSS ([data-bloom] in
 * globals.css), so without JavaScript or under reduced motion the flowers
 * are simply open.
 */
export function Bloom({ children, className }: BloomProps) {
  const ref = useRef<HTMLDivElement>(null);
  const open = useInView(ref, { once: true, amount: 0.4 });
  return (
    <div ref={ref} data-bloom={open ? "open" : "closed"} className={className}>
      {children}
    </div>
  );
}
