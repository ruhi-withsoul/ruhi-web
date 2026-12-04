"use client";

import { X } from "lucide-react";
import { useEffect, useId } from "react";
import { useModalDialog } from "@/hooks/use-modal-dialog";
import { Heading } from "@/components/ui/heading";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { sheetClassName } from "@/components/ui/sheet-class";
import { BagContents } from "./bag-contents";
import { drawerStore, useDrawer } from "./drawer-store";

/**
 * The bag as a modal sheet (`useModalDialog`): rising from the bottom on
 * phones, a panel on the right from md. The drawer store says when it is
 * open; closing returns focus to whatever opened it.
 */
export function BagDrawer({
  fallbackFocus,
}: {
  fallbackFocus: () => HTMLElement | null;
}) {
  const open = useDrawer((s) => s.open);
  const titleId = useId();
  const sheet = useModalDialog({
    onClosed: () => {
      const { opener } = drawerStore.getState();
      drawerStore.getState().hide();
      const target = opener?.isConnected ? opener : fallbackFocus();
      target?.focus();
    },
  });

  const { show, close: closeSheet } = sheet;
  useEffect(() => {
    if (open) show();
    else closeSheet();
  }, [open, show, closeSheet]);

  const close = () => drawerStore.getState().hide();

  return (
    <dialog
      {...sheet.dialogProps}
      aria-labelledby={titleId}
      className={sheetClassName(
        "inset-0 w-full md:right-0 md:left-auto md:w-[min(100%-3rem,28rem)] md:border-l md:border-(--rule)",
        // Rises on phones, slides in from the right on md+.
        "translate-y-4 open:translate-0 starting:open:translate-y-4",
        "md:translate-x-4 md:translate-y-0 md:starting:open:translate-x-4 md:starting:open:translate-y-0",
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
