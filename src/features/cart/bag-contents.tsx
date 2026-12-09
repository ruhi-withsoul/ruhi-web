"use client";

import { EmptyPouch } from "@/components/brand/empty-pouch";
import { LoadingStatus } from "@/components/layout/loading-status";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/lib/routes";
import { bagStore } from "./bag";
import { BagLineItem } from "./bag-line-item";
import { BagTotals } from "./bag-totals";
import { BulkNudge } from "./bulk-nudge";
import { useReconciledBag } from "./use-reconciled-bag";
import { headingClassName } from "@/components/ui/heading";

/** Shown when the bag has nothing in it. */
export function EmptyBag({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <EmptyPouch />
      <p className={headingClassName("h4")}>Your bag is empty.</p>
      <p>
        Take your time. When something feels right, it will wait here for you.
      </p>
      <Button href={routes.shop} onClick={onNavigate} className="mt-2">
        Browse the shop
      </Button>
    </div>
  );
}

/** While the bag is priced: two lines in the shape of BagLineItem. */
export function BagLoading() {
  return (
    <LoadingStatus label="Getting your bag ready…">
      <ul className="divide-y divide-(--rule)">
        {[0, 1].map((i) => (
          <li key={i} className="flex gap-4 py-5">
            <Skeleton block className="aspect-4/5 w-20 shrink-0" />
            <div className="flex-1 space-y-3 pt-1">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="w-1/3" />
              <Skeleton className="mt-5 h-11 w-32" />
            </div>
          </li>
        ))}
      </ul>
    </LoadingStatus>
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
          <BulkNudge
            reconciliation={reconciliation}
            onNavigate={onNavigate}
            className="mt-4"
          />
          <div className="sticky bottom-0 mt-auto space-y-4 border-t border-(--rule) bg-(--bg) pt-5 pb-6 short:static">
            <BagTotals reconciliation={reconciliation} />
            <Button
              href={routes.checkout}
              onClick={onNavigate}
              className="w-full"
            >
              Continue to checkout
            </Button>
          </div>
        </div>
      );
    }
  }
}
