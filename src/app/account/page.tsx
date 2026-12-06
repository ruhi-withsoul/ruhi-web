import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoadingStatus } from "@/components/layout/loading-status";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { signOutAction } from "@/features/account/actions";
import { OrderList } from "@/features/account/order-list";
import { SavedDetailsForm } from "@/features/account/saved-details-form";
import { getCurrentAccount, getMyProfile, listMyOrders } from "@/lib/db";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

/**
 * The signed-in customer's details and orders. The shell is static; the
 * account streams in behind Suspense (it reads the session). src/proxy.ts
 * refreshes the session first.
 */
export default function AccountPage() {
  return (
    <Section tone="cream" space="page" className="min-h-svh">
      <Container width="narrow">
        <Suspense fallback={<AccountLoading />}>
          <Account />
        </Suspense>
      </Container>
    </Section>
  );
}

async function Account() {
  const account = await getCurrentAccount();
  if (!account) redirect(routes.signInThen(routes.account));
  const [profile, orders] = await Promise.all([
    getMyProfile(account),
    listMyOrders(account),
  ]);

  return (
    <div className="space-y-16">
      <header className="space-y-4">
        <Heading as="h1">Your account</Heading>
        <div className="flex flex-wrap items-center justify-between gap-4">
          {account.email && <p>Signed in as {account.email}</p>}
          <form action={signOutAction}>
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
        </div>
      </header>

      <section aria-labelledby="details-heading" className="space-y-6">
        <div className="space-y-2">
          <Heading as="h2" size="h3" id="details-heading">
            Your details
          </Heading>
          <p>We fill these in for you at checkout.</p>
        </div>
        <SavedDetailsForm
          initial={profile ?? { name: "", town: "", pincode: "" }}
        />
      </section>

      <section aria-labelledby="orders-heading" className="space-y-6">
        <Heading as="h2" size="h3" id="orders-heading">
          Your orders
        </Heading>
        {orders === null ? (
          <p role="alert">
            We could not load your orders just now. Please refresh the page in a
            moment.
          </p>
        ) : orders.length === 0 ? (
          <div className="space-y-4">
            <p>
              No orders yet. Orders you place while signed in will appear here.
            </p>
            <Button href={routes.shop} variant="secondary">
              Visit the shop
            </Button>
          </div>
        ) : (
          <OrderList orders={orders} />
        )}
      </section>
    </div>
  );
}

function AccountLoading() {
  return (
    <LoadingStatus label="Loading your account…">
      <div className="space-y-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="w-1/2" />
        <Skeleton block className="h-48 w-full" />
        <Skeleton block className="h-32 w-full" />
      </div>
    </LoadingStatus>
  );
}
