"use client";

import { useCallback, useRef, type MouseEvent } from "react";

/**
 * A native modal <dialog> as a sheet. The dialog gives focus trapping, Esc
 * and an inert page; this adds body scroll lock, closing on a backdrop tap,
 * and `onClosed` for every way of closing (Esc, backdrop, links, buttons),
 * e.g. to return focus. Spread `dialogProps` on the <dialog>.
 */
export function useModalDialog({ onClosed }: { onClosed: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  const show = useCallback(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
  }, []);

  const close = useCallback(() => {
    if (ref.current?.open) ref.current.close();
  }, []);

  const dialogProps = {
    ref,
    onClose: () => {
      document.documentElement.style.overflow = "";
      onClosed();
    },
    // A click on the dialog element itself is a click on the backdrop:
    // the sheet's content fills the dialog box.
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      if (event.target === event.currentTarget) close();
    },
  };

  return { show, close, dialogProps };
}
