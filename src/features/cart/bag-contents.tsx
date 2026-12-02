"use client";

import Link from "next/link";
import { Sparkle } from "@/components/brand/sparkle";
import { Button, buttonClassName } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { bagStore } from "./bag";
import { BagLineItem } from "./bag-line-item";
import { BagTotals } from "./bag-totals";
import { useReconciledBag } from "./use-reconciled-bag";

/** Shown when the bag has nothing in it. */
export function EmptyBag({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <Sparkle size={20} />
      <p className="font-display text-h4 font-bold text-(--heading)">
        Your bag is empty.
      </p>
      <p>
        Take your time. When something feels right, it will wait here for you.
      </p>
      <Link
        href={routes.shop}
        onClick={onNavigate}
        className={buttonClassName("primary", "mt-2")}
      >
        Browse the shop
      </Link>
    </div>
  );
}

/** A quiet line while the bag is priced. */
export function BagLoading() {
  return (
    <p role="status" className="py-12 text-center">
      Getting your bag ready…
    </p>
  );
}

/**
 * What is inside the drawer: the priced lines, totals and the way to
 * checkout. Mounted only while the drawer is open, so each opening reads
 * prices fresh.
 */
export function BagContents({ onNavigate }: { onNavigate: () => void }) {
  const bag = useReconciledBag(true);
  const { setQty, remove } = bagStore.getState();

  switch (bag.state) {
    case "loading":
      return <BagLoading />;
    case "empty":
      return <EmptyBag onNavigate={onNavigate} />;
    case "error":
      return (
        <div role="alert" className="space-y-4 py-12 text-center">
          <p>{bag.message}</p>
          <Button variant="secondary" onClick={bag.retry}>
            Try again
          </Button>
        </div>
      );
    case "ready": {
      const { reconciliation } = bag;
      return (
        <div className="flex min-h-full flex-col">
          <ul className="divide-y divide-(--rule)">
            {reconciliation.lines.map((line) => (
              <BagLineItem
                key={line.key}
                line={line}
                editable
                onQtyChange={(qty) =>
                  setQty(line.key, qty, line.details?.minOrderQty)
                }
                onRemove={() => remove(line.key)}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
          <div className="sticky bottom-0 mt-auto space-y-4 border-t border-(--rule) bg-(--bg) pt-5 pb-6 short:static">
            <BagTotals reconciliation={reconciliation} />
            <Link
              href={routes.checkout}
              onClick={onNavigate}
              className={buttonClassName("primary", "w-full")}
            >
              Continue to checkout
            </Link>
          </div>
        </div>
      );
    }
  }
}
