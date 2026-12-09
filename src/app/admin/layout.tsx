import { LogOut, Store } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SkipLink } from "@/components/layout/skip-link";
import { buttonClassName } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { signOutAction } from "@/features/account/actions";
import { AdminNav } from "@/features/admin/admin-nav";
import { routes } from "@/lib/routes";

/** Shop and sign out: quiet icon buttons on phones, labelled from sm. */
const barButtonClassName = buttonClassName("secondary", "px-3 sm:px-4");

/**
 * The desks' own frame, instead of the shop's header and footer: a plum
 * bar with the wordmark, the desks as tabs (orders, enquiries, team), and
 * a way to the shop and to sign out. On phones the tabs take a row of
 * their own under the wordmark. Static; the pages read the session.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <SkipLink />
      <Section as="header" tone="plum">
        <Container className="flex flex-wrap items-center gap-x-8 gap-y-1 pt-2 pb-1 sm:py-2">
          <Link href={routes.admin} className="rounded-brand">
            <Logo variant="word" tone="cream" width={80} title="Ruhi" />
          </Link>
          <AdminNav className="order-last w-full sm:order-none sm:w-auto" />
          <div className="ml-auto flex items-center gap-2">
            <Link href={routes.shop} className={barButtonClassName}>
              <Store aria-hidden="true" className="size-5" />
              <span className="max-sm:sr-only">Shop</span>
            </Link>
            <form action={signOutAction}>
              <button type="submit" className={barButtonClassName}>
                <LogOut aria-hidden="true" className="size-5" />
                <span className="max-sm:sr-only">Sign out</span>
              </button>
            </form>
          </div>
        </Container>
      </Section>
      {/* tabIndex lets the skip link move focus here, not just scroll. */}
      <main id="content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
    </>
  );
}
