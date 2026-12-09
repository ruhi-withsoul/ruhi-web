import { ClipboardList, LogOut } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { accountLayoutClassName } from "@/features/account/account-layout";
import { AccountSkeleton } from "@/features/account/account-skeleton";
import { signOutAction } from "@/features/account/actions";
import { NoOrders } from "@/features/account/no-orders";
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
 * The signed-in customer's orders and saved details: orders take the room
 * on wide screens, details sit in a card beside them. The shell is static; the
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
  const firstName = profile?.name.trim().split(/\s+/)[0];
  const layout = accountLayoutClassName;

  return (
    <div className={layout.page}>
      <header className={layout.header}>
        <div className={layout.intro}>
          <Eyebrow>Your account</Eyebrow>
          <Heading as="h1">
            {firstName ? `Hello, ${firstName}` : "Hello"}
          </Heading>
          {account.email && (
            <p>
              Signed in as{" "}
              <span className="font-semibold break-all">{account.email}</span>
            </p>
          )}
        </div>
        <div className={layout.actions}>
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
              <LogOut aria-hidden="true" className="size-5" />
              Sign out
            </Button>
          </form>
        </div>
      </header>

      <div className={layout.columns}>
        <section aria-labelledby="orders-heading" className={layout.orders}>
          <div className={layout.ordersHeading}>
            <Heading as="h2" size="h3" id="orders-heading">
              Your orders
            </Heading>
            {orders && orders.length > 0 && (
              <p className="text-small">
                {orders.length === 1 ? "1 order" : `${orders.length} orders`}
              </p>
            )}
          </div>
          {orders === null ? (
            <p role="alert">
              We could not load your orders just now. Please refresh the page in
              a moment.
            </p>
          ) : orders.length === 0 ? (
            <NoOrders />
          ) : (
            <OrderList orders={orders} />
          )}
        </section>

        <Card
          as="section"
          aria-labelledby="details-heading"
          className={layout.details}
        >
          <div className={layout.detailsIntro}>
            <Heading as="h2" size="h3" id="details-heading">
              Your details
            </Heading>
            <p>We fill these in for you at checkout.</p>
          </div>
          <SavedDetailsForm
            initial={profile ?? { name: "", phone: "", town: "", pincode: "" }}
          />
        </Card>
      </div>
    </div>
  );
}
