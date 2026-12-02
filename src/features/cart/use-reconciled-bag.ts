"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reconcileBag } from "@/features/checkout/server";
import { applyQuantities } from "@/features/checkout/reconcile";
import type { Reconciliation } from "@/features/checkout/types";
import { useBag, useBagHydrated } from "./bag";
import { lineKey, selectLines, type BagLine } from "./bag-store";
import { readSeenPrices, rememberSeenPrices } from "./seen-prices";

export type ReconciledBag =
  | { state: "loading" }
  | { state: "empty" }
  | { state: "error"; message: string; retry: () => void }
  | {
      state: "ready";
      reconciliation: Reconciliation;
      /** Use a reconciliation the server sent back (e.g. from prepareOrder). */
      replace: (next: Reconciliation) => void;
    };

/** The products in the bag, as one stable string: refetch only when it changes. */
const productSet = (lines: readonly BagLine[]) =>
  lines.map(lineKey).toSorted().join("|");

/**
 * The bag priced by the server. Asks once when `enabled` (the drawer is
 * open, or the checkout page is showing) and again only when a new line
 * appears; quantity changes and removals are worked out here.
 */
export function useReconciledBag(enabled: boolean): ReconciledBag {
  const hydrated = useBagHydrated();
  const lines = useBag(selectLines);
  const [fetched, setFetched] = useState<Reconciliation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const request = useRef(0);
  // The effect reads the latest lines without refetching on every change.
  const linesRef = useRef(lines);
  useEffect(() => {
    linesRef.current = lines;
  });

  const applied = useMemo(
    () => (fetched ? applyQuantities(fetched, lines) : null),
    [fetched, lines],
  );
  const needsFetch = enabled && hydrated && lines.length > 0 && !applied;
  const key = needsFetch ? `${productSet(lines)}#${attempt}` : null;

  useEffect(() => {
    if (key === null) return;
    const id = ++request.current;
    const seen = readSeenPrices();
    const current = linesRef.current;
    reconcileBag(
      current.map(({ productId, variantId, qty }) => {
        const k = lineKey({ productId, variantId });
        return {
          productId,
          ...(variantId && { variantId }),
          qty,
          ...(k in seen && { seenPrice: seen[k] }),
        };
      }),
    ).then(
      (result) => {
        if (id !== request.current) return;
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setError(null);
        setFetched(result.reconciliation);
        // First sight of a line sets the price we compare against later.
        const firstSeen = Object.fromEntries(
          result.reconciliation.lines
            .filter((line) => line.details && !(line.key in seen))
            .map((line) => [line.key, line.details?.unitPrice ?? null]),
        );
        rememberSeenPrices(
          firstSeen,
          result.reconciliation.lines.map((line) => line.key),
        );
      },
      () => {
        if (id === request.current) {
          setError("We could not load your bag just now. Please try again.");
        }
      },
    );
  }, [key]);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);
  const replace = useCallback((next: Reconciliation) => setFetched(next), []);

  if (!hydrated) return { state: "loading" };
  if (lines.length === 0) return { state: "empty" };
  if (error && !applied) return { state: "error", message: error, retry };
  if (!applied) return { state: "loading" };
  return { state: "ready", reconciliation: applied, replace };
}
