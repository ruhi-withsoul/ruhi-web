"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

/**
 * While `open`, call `onOutside` when a press lands outside `ref`: the
 * usual way a popup (list, calendar, menu) closes. Listens on pointerdown
 * so it closes before the press does anything else.
 */
export function usePointerDownOutside(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onOutside: () => void,
): void {
  const outside = useEffectEvent(onOutside);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) outside();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [ref, open]);
}
