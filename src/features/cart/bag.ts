"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useStore } from "zustand";
import { BAG_STORAGE_KEY, createBagStore, type BagState } from "./bag-store";

/** The one bag for this browser tab, kept in localStorage. */
export const bagStore = createBagStore();

let listening = false;

/** Read localStorage once, and follow changes made in other tabs. */
function startBag(): void {
  if (!bagStore.persist.hasHydrated()) void bagStore.persist.rehydrate();
  if (listening) return;
  listening = true;
  window.addEventListener("storage", (event) => {
    if (event.key === BAG_STORAGE_KEY) void bagStore.persist.rehydrate();
  });
}

const subscribeHydration = (onChange: () => void) =>
  bagStore.persist.onFinishHydration(onChange);

/**
 * False on the server and during the first client render, true once the
 * stored bag has been read. Render anything bag-dependent (the header
 * count, the drawer) only when true, so server and client HTML match.
 */
export function useBagHydrated(): boolean {
  useEffect(startBag, []);
  return useSyncExternalStore(
    subscribeHydration,
    () => bagStore.persist.hasHydrated(),
    () => false,
  );
}

/** Select from the bag, e.g. `useBag(selectCount)`. */
export function useBag<T>(selector: (state: BagState) => T): T {
  return useStore(bagStore, selector);
}
