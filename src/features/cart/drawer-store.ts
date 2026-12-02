"use client";

import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";

/**
 * Whether the bag drawer is open. Shared so the header button and the
 * product page's "View bag" both open the one drawer.
 */
type DrawerState = {
  open: boolean;
  /** Where focus goes back to on close. */
  opener: HTMLElement | null;
  show(opener?: HTMLElement | null): void;
  hide(): void;
};

export const drawerStore = createStore<DrawerState>()((set) => ({
  open: false,
  opener: null,
  show: (opener = null) => set({ open: true, opener }),
  hide: () => set({ open: false }),
}));

export function useDrawer<T>(selector: (state: DrawerState) => T): T {
  return useStore(drawerStore, selector);
}
