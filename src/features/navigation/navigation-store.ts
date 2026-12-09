"use client";

import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import { navigates } from "./navigates";

/**
 * Whether a navigation is on its way: from a click until the new URL
 * commits (the page, or its skeleton, is on screen). Drives
 * <NavigationLoader>.
 */
type NavigationState = {
  pending: boolean;
  start(): void;
  done(): void;
};

export const navigationStore = createStore<NavigationState>()((set) => ({
  pending: false,
  start: () => set({ pending: true }),
  done: () => set({ pending: false }),
}));

export function useNavigation<T>(selector: (state: NavigationState) => T): T {
  return useStore(navigationStore, selector);
}

/**
 * Call before a navigation made in code (router.push/replace), so the
 * loader shows if it's slow. Link clicks and GET forms are caught on
 * their own. Ignored for the page you are on (no URL change would end it).
 */
export function startNavigation(href: string): void {
  if (navigates(href, window.location.href)) navigationStore.getState().start();
}
