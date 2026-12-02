"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { Heading } from "@/components/ui/heading";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { cn } from "@/lib/utils/cn";
import { BagContents } from "./bag-contents";
import { drawerStore, useDrawer } from "./drawer-store";

/**
 * The bag as a native modal <dialog>: a full-height sheet rising from the
 * bottom on phones, a panel on the right from md. Like the mobile menu,
 * the dialog gives focus trapping, Esc and an inert page; this adds
 * backdrop-tap close, scroll lock and returning focus to whatever opened
 * it.
 */
export function BagDrawer({
  fallbackFocus,
}: {
  fallbackFocus: () => HTMLElement | null;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = useDrawer((s) => s.open);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  const close = () => drawerStore.getState().hide();

  // Fires for every way of closing: Esc, backdrop, links, the close button.
  const onClose = () => {
    document.documentElement.style.overflow = "";
    const { opener } = drawerStore.getState();
    drawerStore.getState().hide();
    const target = opener?.isConnected ? opener : fallbackFocus();
    target?.focus();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className={cn(
        "fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none p-0",
        "md:right-0 md:left-auto md:w-[min(100%-3rem,28rem)] md:border-l md:border-(--rule)",
        "border-0 bg-(--bg) text-(--fg) backdrop:bg-plum/40",
        // Subtle rise (phones) or slide (md+); reduced motion turns it off.
        "translate-y-4 opacity-0 md:translate-x-4 md:translate-y-0",
        "transition-[opacity,translate,overlay,display] transition-discrete duration-(--duration-base) ease-brand",
        "open:translate-0 open:opacity-100",
        "starting:open:translate-y-4 starting:open:opacity-0 md:starting:open:translate-x-4 md:starting:open:translate-y-0",
        "motion-reduce:transition-none",
      )}
    >
      <div className="flex min-h-full flex-col px-4 pt-3 sm:px-6">
        <div className="flex items-center justify-between border-b border-(--rule) pb-3">
          <Heading as="h2" size="h3" id={titleId}>
            Your bag
          </Heading>
          <button
            type="button"
            aria-label="Close bag"
            onClick={close}
            className={iconButtonClassName("-mr-2")}
          >
            <X aria-hidden="true" className="size-6" />
          </button>
        </div>
        <div className="flex flex-1 flex-col">
          {open && <BagContents onNavigate={close} />}
        </div>
      </div>
    </dialog>
  );
}
