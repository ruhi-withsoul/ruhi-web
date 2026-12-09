import { ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { accountClassName } from "@/features/account/account-layout";
import { AccountSkeleton } from "@/features/account/account-skeleton";
import { signOutAction } from "@/features/account/actions";
import { OrderList } from "@/features/account/order-list";
import { SavedDetailsForm } from "@/features/account/saved-details-form";
import {
  getAdmin,
  getCurrentAccount,
  getMyProfile,
  listMyOrders,
} from "@/lib/db";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

/**
 * The signed-in customer's details and orders. The shell is static; the
 * account streams in behind Suspense (it reads the session). src/proxy.ts
 * refreshes the session first, and sends signed-out visitors to sign in.
 * Team members also get a button to the orders desk.
 */
export default function AccountPage() {
  return (
    <Section tone="cream" space="page" className="min-h-svh">
      <Container>
        <Suspense fallback={<AccountSkeleton />}>
          <Account />
        </Suspense>
      </Container>
    </Section>
  );
}

async function Account() {
  const account = await getCurrentAccount();
  if (!account) redirect(routes.signInThen(routes.account));
  const [profile, orders, admin] = await Promise.all([
    getMyProfile(account),
    listMyOrders(account),
    getAdmin(account),
  ]);

  return (
    <div className={accountClassName.page}>
      <header className="space-y-4">
        <Heading as="h1">Your account</Heading>
        <div className="flex flex-wrap items-center justify-between gap-4">
          {account.email && <p>Signed in as {account.email}</p>}
          <div className="flex flex-wrap gap-3">
            {/* The team's way in: the header stays static and never
                knows who is signed in. */}
            {admin && (
              <Button href={routes.admin}>
                <ClipboardList aria-hidden="true" className="size-5" />
                Orders desk
              </Button>
            )}
            <form action={signOutAction}>
              <Button type="submit" variant="secondary">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className={accountClassName.columns}>
        <section
          aria-labelledby="details-heading"
          className={accountClassName.details}
        >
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

        <section
          aria-labelledby="orders-heading"
          className={accountClassName.orders}
        >
          <Heading as="h2" size="h3" id="orders-heading">
            Your orders
          </Heading>
          {orders === null ? (
            <p role="alert">
              We could not load your orders just now. Please refresh the page in
              a moment.
            </p>
          ) : orders.length === 0 ? (
            <div className="space-y-4">
              <p>
                No orders yet. Orders you place while signed in will appear
                here.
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
    </div>
  );
}
