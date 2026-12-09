"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { LotusLoader } from "@/components/brand/lotus-loader";
import { Section } from "@/components/ui/section";
import {
  navigationStore,
  startNavigation,
  useNavigation,
} from "./navigation-store";

/** Never left showing: past this, assume the navigation went nowhere. */
const GIVE_UP_MS = 20_000;

/** A plain left click on a link to another page here. */
function onClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link =
    event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement)) return;
  if ((link.target && link.target !== "_self") || link.hasAttribute("download"))
    return;
  startNavigation(link.href);
}

/** A GET form (the desk's search) loads its action with the fields. */
function onSubmit(event: SubmitEvent) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || event.defaultPrevented) return;
  // No action: a form run in code (steps, sign-in). Its method still reads
  // "get" by default, and this listener runs before React can prevent it.
  if (!form.hasAttribute("action")) return;
  if (form.method !== "get" || (form.target && form.target !== "_self")) return;
  const url = new URL(form.action);
  for (const [name, value] of new FormData(form)) {
    if (typeof value === "string") url.searchParams.append(name, value);
  }
  startNavigation(url.href);
}

/**
 * Feedback between a click and the next page: until the new URL commits
 * (the page or its skeleton shows), a thin gold bar, then, past ~1.5s,
 * the lotus over a soft veil. Both fade in late (globals.css), so a quick
 * or prefetched navigation never shows them. The veil sits under the
 * header and lets clicks through, so another choice is always open.
 * Once, in the root layout.
 */
export function NavigationLoader() {
  const pending = useNavigation((state) => state.pending);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL committed: the next page (or its skeleton) is showing.
  useEffect(() => {
    navigationStore.getState().done();
  }, [pathname, searchParams]);

  useEffect(() => {
    // Capture: before Link's own handler takes the click.
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);

  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(
      () => navigationStore.getState().done(),
      GIVE_UP_MS,
    );
    return () => window.clearTimeout(timer);
  }, [pending]);

  if (!pending) return null;
  return (
    <>
      <div
        aria-hidden="true"
        className="navigation-bar pointer-events-none fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gold"
      />
      <Section
        as="div"
        tone="cream"
        className="navigation-veil pointer-events-none fixed inset-x-0 top-[calc(var(--header-height)+var(--announcement-height))] bottom-0 z-30 flex items-center justify-center bg-(--bg)/85"
      >
        <LotusLoader />
      </Section>
    </>
  );
}
