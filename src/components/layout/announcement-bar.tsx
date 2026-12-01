"use client";

import { X } from "lucide-react";
import { useCallback, useId, useSyncExternalStore } from "react";
import { Container } from "@/components/ui/container";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { InlineScript } from "@/components/ui/inline-script";
import { SiteLink } from "@/components/ui/site-link";
import { dismissalKey } from "@/lib/announcement";
import type { Announcement } from "@/lib/site";

const CHANGE_EVENT = "ruhi:announcement-dismissed";

function readDismissed(key: string): boolean {
  try {
    return sessionStorage.getItem(key) !== null;
  } catch {
    // Storage blocked (e.g. some private modes): just show the bar.
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/**
 * A thin maroon band above the header. Dismissal is remembered for the
 * session, keyed by a hash of the text, so a new message shows again.
 *
 * No layout shift: the server renders the bar, and an inline script hides
 * it before first paint if this text was already dismissed. React then
 * agrees on hydration (server snapshot = shown, client snapshot = hidden).
 */
export function AnnouncementBar({
  announcement,
}: {
  announcement: Announcement;
}) {
  const id = useId();
  const key = dismissalKey(announcement.text);
  const dismissed = useSyncExternalStore(
    subscribe,
    () => readDismissed(key),
    () => false,
  );

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(key, "1");
    } catch {
      // Not remembered, but still closes for this page view.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, [key]);

  if (dismissed) return null;

  return (
    <>
      <div
        id={id}
        data-tone="maroon"
        suppressHydrationWarning
        className="bg-(--bg) text-(--fg)"
      >
        <Container
          width="wide"
          className="flex min-h-11 items-center justify-center gap-2 pr-2 sm:pr-4"
        >
          <p className="flex-1 py-2 text-center text-small">
            {announcement.text}
            {announcement.link && (
              <>
                {" "}
                <SiteLink
                  link={announcement.link}
                  className="font-semibold whitespace-nowrap underline decoration-1 underline-offset-4"
                >
                  {announcement.link.label}
                </SiteLink>
              </>
            )}
          </p>
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={dismiss}
            className={iconButtonClassName("text-(--fg) hover:bg-(--fg)/10")}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </Container>
      </div>
      <InlineScript
        code={`try{if(sessionStorage.getItem(${JSON.stringify(key)})!==null)document.getElementById(${JSON.stringify(id)}).hidden=true}catch(e){}`}
      />
    </>
  );
}
