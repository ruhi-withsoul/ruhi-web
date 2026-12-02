"use client";

import { ShoppingBag } from "lucide-react";
import { useRef } from "react";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { track } from "@/lib/analytics";
import { bagStore, useBag, useBagHydrated } from "./bag";
import { selectCount } from "./bag-store";
import { BagDrawer } from "./bag-drawer";
import { drawerStore, useDrawer } from "./drawer-store";

/** "Bag, 2 items". Before the stored bag is read, just "Bag". */
export function bagLabel(count: number | null): string {
  if (count === null) return "Bag";
  return `Bag, ${count} ${count === 1 ? "item" : "items"}`;
}

/**
 * The header's bag button, in the slot reserved for it (44 × 44px, so
 * nothing shifts). The count badge appears once the stored bag has been
 * read after mount; the server HTML never has one.
 */
export function BagButton() {
  const button = useRef<HTMLButtonElement>(null);
  const hydrated = useBagHydrated();
  const count = useBag(selectCount);
  const open = useDrawer((s) => s.open);
  const shown = hydrated ? count : null;

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={bagLabel(shown)}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          drawerStore.getState().show(button.current);
          track("open_bag", { lineCount: bagStore.getState().lines.length });
        }}
        className={iconButtonClassName("relative")}
      >
        <ShoppingBag aria-hidden="true" className="size-6" />
        {shown !== null && shown > 0 && (
          <span
            aria-hidden="true"
            data-testid="bag-count"
            className="absolute top-0.5 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-maroon px-1 font-body text-label leading-none font-semibold text-cream tabular-nums"
          >
            {shown}
          </span>
        )}
      </button>
      <BagDrawer fallbackFocus={() => button.current} />
    </>
  );
}
