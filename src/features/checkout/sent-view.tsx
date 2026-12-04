"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { EmptyPouch } from "@/components/brand/empty-pouch";
import { EnvelopeIllustration } from "@/components/brand/envelope-illustration";
import { LotusLoader } from "@/components/brand/lotus-loader";
import { buttonClassName } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { bagStore } from "@/features/cart/bag";
import { clearSeenPrices } from "@/features/cart/seen-prices";
import { routes } from "@/lib/routes";
import {
  clearDetails,
  loadLastOrder,
  saveLastOrder,
  type LastOrder,
} from "./session";

// The last order as a string snapshot (stable between renders); null on
// the server, so the page renders the same there and on first paint.
const noop = () => () => {};
const snapshot = () => JSON.stringify(loadLastOrder());

function useLastOrder(): LastOrder | null | undefined {
  const raw = useSyncExternalStore(noop, snapshot, () => undefined);
  return raw === undefined ? undefined : (JSON.parse(raw) as LastOrder | null);
}

/**
 * After sending: thank them, give the reference, and leave the bag alone
 * until they say the message went. On phones WhatsApp opens from here,
 * so Back returns to this page.
 */
export function SentView() {
  const order = useLastOrder();
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (!order?.openOnArrival) return;
    saveLastOrder({ ...order, openOnArrival: false });
    window.location.assign(order.url);
  }, [order]);

  // Read from this tab's session just after hydration; the loader only
  // appears if that takes a noticeable moment.
  if (order === undefined) return <LotusLoader className="py-12" />;

  if (order === null) {
    return (
      <Message heading="Nothing waiting here." picture={<EmptyPouch />}>
        <p>
          If you have just sent an order, you will find it in WhatsApp. Your bag
          is just as you left it.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <Link href={routes.shop} className={buttonClassName("primary")}>
            Back to the shop
          </Link>
        </div>
      </Message>
    );
  }

  function clear() {
    bagStore.getState().clear();
    clearSeenPrices();
    clearDetails();
    setCleared(true);
  }

  return (
    <Message
      heading="Thank you."
      picture={<EnvelopeIllustration className="w-40" />}
    >
      <Eyebrow>Your reference</Eyebrow>
      <p
        className="font-display text-h3 font-bold text-(--heading) tabular-nums"
        data-testid="order-ref"
      >
        {order.ref}
      </p>
      <p>
        Your order is waiting in WhatsApp. Press send and we will reply to
        confirm the price, delivery and timeline.
      </p>
      {cleared ? (
        <div role="status" className="space-y-4 pt-4">
          <p>Your bag is clear. Thank you for ordering with us.</p>
          <Link href={routes.shop} className={buttonClassName("primary")}>
            Back to the shop
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <a
            href={order.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClassName("secondary")}
          >
            <MessageCircle aria-hidden="true" className="size-5" />
            Open WhatsApp again
          </a>
          <button
            type="button"
            onClick={clear}
            className={buttonClassName("primary")}
          >
            I have sent it — clear my bag
          </button>
        </div>
      )}
    </Message>
  );
}

function Message({
  heading,
  picture,
  children,
}: {
  heading: string;
  picture: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      {picture}
      <Heading as="h1">{heading}</Heading>
      <div className="max-w-prose space-y-3">{children}</div>
    </div>
  );
}
