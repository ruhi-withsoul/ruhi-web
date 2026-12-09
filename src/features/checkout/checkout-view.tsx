"use client";

import { subtotalBucket, track } from "@/lib/analytics";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { bagStore } from "@/features/cart/bag";
import { BagLoading, EmptyBag } from "@/features/cart/bag-contents";
import { BagLineItem } from "@/features/cart/bag-line-item";
import { lineKey } from "@/features/cart/bag-store";
import { toLineInput } from "@/features/cart/line-input";
import { BagTotals } from "@/features/cart/bag-totals";
import { BulkNudge } from "@/features/cart/bulk-nudge";
import { drawerStore } from "@/features/cart/drawer-store";
import { rememberSeenPrices } from "@/features/cart/seen-prices";
import { useReconciledBag } from "@/features/cart/use-reconciled-bag";
import { routes } from "@/lib/routes";
import { CheckoutForm } from "./checkout-form";
import type { DetailsDraft, FieldErrors } from "./details";
import { getCheckoutProvider } from "./providers";
import { hasBlockingLines } from "./reconcile";
import { prepareOrder, type CheckoutAccount } from "./server";
import { saveLastOrder } from "./session";
import { useCheckoutAccount } from "./use-checkout-account";
import { startNavigation } from "@/features/navigation/navigation-store";

/**
 * Phones open WhatsApp in the same tab (the app takes over); computers get
 * a new tab, so the site stays open behind it.
 */
function opensInSameTab(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * The checkout page's body: the bag as the server prices it now, and the
 * details form. Sending goes prepareOrder → provider.submit → open the
 * link; the UI never knows the provider is WhatsApp.
 */
export function CheckoutView({ whatsappNumber }: { whatsappNumber: string }) {
  const router = useRouter();
  const bag = useReconciledBag(true);
  const who = useCheckoutAccount();
  const editButton = useRef<HTMLButtonElement>(null);
  const [pending, setPending] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>();
  const [formError, setFormError] = useState<string | null>(null);

  // Both load in parallel; the form waits for the account so saved
  // details are there from its first render.
  if (bag.state === "loading" || who.state === "loading") return <BagLoading />;
  if (bag.state === "empty") return <EmptyBag />;
  if (bag.state === "error") {
    return (
      <div role="alert" className="space-y-4 py-12 text-center">
        <p>{bag.message}</p>
        <Button variant="secondary" onClick={bag.retry}>
          Try again
        </Button>
      </div>
    );
  }

  const { reconciliation, replace } = bag;
  const blocked = hasBlockingLines(reconciliation);

  async function send(details: DetailsDraft) {
    setPending(true);
    setFormError(null);
    setServerErrors(undefined);
    // A new tab must open inside the click, or it is blocked as a popup.
    const sameTab = opensInSameTab();
    const tab = sameTab ? null : window.open("", "_blank");

    const lines = bagStore.getState().lines.map((line) => toLineInput(line));
    const prepared = await prepareOrder(lines, details);
    if (!prepared.ok) {
      tab?.close();
      if (prepared.reconciliation) replace(prepared.reconciliation);
      if (prepared.errors) setServerErrors(prepared.errors);
      else setFormError(prepared.message);
      setPending(false);
      return;
    }

    const result = await getCheckoutProvider({ whatsappNumber }).submit(
      prepared.draft,
    );
    if (result.type === "error") {
      tab?.close();
      setFormError(result.message);
      setPending(false);
      return;
    }

    track("checkout_submitted", {
      lineCount: prepared.draft.lines.length,
      subtotalBucket: subtotalBucket(prepared.draft.subtotal),
    });

    // They have now seen these prices: no "Price updated" next time.
    rememberSeenPrices(
      Object.fromEntries(
        reconciliation.lines.map((line) => [
          line.key,
          line.details?.unitPrice ?? null,
        ]),
      ),
      bagStore.getState().lines.map(lineKey),
    );

    if (tab) {
      tab.opener = null;
      tab.location.href = result.url;
      saveLastOrder({
        ref: prepared.draft.ref,
        url: result.url,
        openOnArrival: false,
      });
    } else {
      // Same tab (or the new tab was blocked): /checkout/sent opens it,
      // so Back from WhatsApp lands on the thank-you page.
      saveLastOrder({
        ref: prepared.draft.ref,
        url: result.url,
        openOnArrival: true,
      });
    }
    startNavigation(routes.checkoutSent);
    router.push(routes.checkoutSent);
  }

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,42rem)_minmax(0,26rem)] lg:justify-between lg:gap-16">
      <section
        aria-labelledby="summary-heading"
        className="rounded-brand border border-(--rule) px-4 sm:px-6 lg:order-2"
      >
        <div className="flex items-center justify-between gap-4 border-b border-(--rule) py-4">
          <Heading as="h2" size="h4" id="summary-heading">
            Your order
          </Heading>
          <button
            ref={editButton}
            type="button"
            onClick={() => drawerStore.getState().show(editButton.current)}
            className="min-h-11 font-semibold underline decoration-(color:--rule) underline-offset-4"
          >
            Edit bag
          </button>
        </div>
        <ul className="divide-y divide-(--rule)">
          {reconciliation.lines.map((line) => (
            <BagLineItem
              key={line.key}
              line={line}
              onRemove={() => bagStore.getState().remove(line.key)}
            />
          ))}
        </ul>
        <div className="border-t border-(--rule) py-5">
          <BagTotals reconciliation={reconciliation} />
        </div>
        <BulkNudge reconciliation={reconciliation} className="mb-5" />
      </section>

      <section aria-labelledby="details-heading" className="lg:order-1">
        <Heading as="h2" size="h3" id="details-heading">
          Your details
        </Heading>
        <p className="mt-2">
          Tell us who it is for, where and when. We will confirm everything with
          you on WhatsApp.
        </p>
        <AccountNote account={who.account} />
        <div className="mt-8">
          <CheckoutForm
            today={reconciliation.today}
            earliestDate={reconciliation.earliestDate}
            blocked={blocked}
            pending={pending}
            serverErrors={serverErrors}
            formError={formError}
            onSubmit={send}
            onEdit={() => {
              if (serverErrors) setServerErrors(undefined);
            }}
            saved={who.account?.saved}
          />
        </div>
      </section>
    </div>
  );
}

/** Signed in: where the order goes. A guest: signing in is offered, never needed. */
function AccountNote({ account }: { account: CheckoutAccount }) {
  if (account) {
    return (
      <p className="mt-3 text-small">
        {account.email ? <>Signed in as {account.email}. </> : null}
        This order will be saved to your account.
      </p>
    );
  }
  return (
    <p className="mt-3 text-small">
      Ordering as a guest.{" "}
      <Link
        href={routes.signInThen(routes.checkout)}
        className="font-semibold underline decoration-(color:--rule) underline-offset-4"
      >
        Sign in
      </Link>{" "}
      to keep your orders and details in one place. It is optional.
    </p>
  );
}
