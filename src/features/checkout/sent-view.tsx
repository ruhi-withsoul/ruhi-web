"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { EmptyPouch } from "@/components/brand/empty-pouch";
import { EnvelopeIllustration } from "@/components/brand/envelope-illustration";
import { LotusLoader } from "@/components/brand/lotus-loader";
import { MessageBody } from "@/components/layout/message-body";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { headingClassName } from "@/components/ui/heading";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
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
      <MessageBody
        heading="Nothing waiting here."
        illustration={<EmptyPouch />}
        actions={<Button href={routes.shop}>Back to the shop</Button>}
      >
        <p>
          If you have just sent an order, you will find it in WhatsApp. Your bag
          is just as you left it.
        </p>
      </MessageBody>
    );
  }

  function clear() {
    bagStore.getState().clear();
    clearSeenPrices();
    clearDetails();
    setCleared(true);
  }

  return (
    <MessageBody
      heading="Thank you."
      illustration={<EnvelopeIllustration className="w-40" />}
      actions={
        !cleared && (
          <>
            <WhatsAppButton href={order.url} variant="secondary">
              Open WhatsApp again
            </WhatsAppButton>
            <Button onClick={clear}>I have sent it — clear my bag</Button>
          </>
        )
      }
    >
      <Eyebrow>Your reference</Eyebrow>
      <p
        className={headingClassName("h3", "tabular-nums")}
        data-testid="order-ref"
      >
        {order.ref}
      </p>
      <p>
        Your order is waiting in WhatsApp. Press send and we will reply to
        confirm the price, delivery and timeline.
      </p>
      <p>
        Keep this reference. With it and your mobile number, you can{" "}
        <Link
          href={routes.trackRef(order.ref)}
          className="font-semibold text-(--heading) underline decoration-(color:--rule) underline-offset-4"
        >
          track your order
        </Link>{" "}
        any time.
      </p>
      {cleared && (
        <div role="status" className="space-y-4 pt-4">
          <p>Your bag is clear. Thank you for ordering with us.</p>
          <Button href={routes.shop}>Back to the shop</Button>
        </div>
      )}
    </MessageBody>
  );
}
