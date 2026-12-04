"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The sticky header bar. A 1px gold hairline appears once the page has
 * scrolled ~8px, detected with an IntersectionObserver on a sentinel at the
 * top of the document (no scroll listener). It never hides on scroll,
 * except on very short screens, where it scrolls away with the page.
 */
export function StickyHeader({ children }: { children: ReactNode }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const element = sentinel.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setScrolled(!entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Absolute to the document: leaves view after 8px of scroll. */}
      <div
        ref={sentinel}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-2"
      />
      <header
        data-scrolled={scrolled ? "" : undefined}
        className="sticky top-0 z-40 border-b border-transparent bg-(--bg) transition-colors duration-(--duration-base) ease-brand data-scrolled:border-(--rule) short:static"
      >
        {children}
      </header>
    </>
  );
}
