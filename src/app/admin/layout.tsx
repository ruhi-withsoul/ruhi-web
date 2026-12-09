import { MessagesSquare, Store, Users } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SkipLink } from "@/components/layout/skip-link";
import { buttonClassName } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { signOutAction } from "@/features/account/actions";
import { routes } from "@/lib/routes";

/**
 * The orders desk's own frame, instead of the shop's header and footer: a
 * slim plum bar with the wordmark, enquiries, the team, a way to the shop and sign out. Static;
 * the page reads the session.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <SkipLink />
      <Section as="header" tone="plum">
        <Container className="flex items-center justify-between gap-3 py-2">
          <Link
            href={routes.admin}
            className="flex items-center gap-3 rounded-brand"
          >
            <Logo variant="word" tone="cream" width={80} title="Ruhi" />
            <span className="border-l border-(--rule) pl-3 font-body text-label font-semibold tracking-label text-(--accent-text) uppercase">
              Orders
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={routes.adminEnquiries}
              className={buttonClassName("secondary", "px-3 sm:px-4")}
            >
              <MessagesSquare aria-hidden="true" className="size-5" />
              <span className="max-sm:sr-only">Enquiries</span>
            </Link>
            <Link
              href={routes.adminTeam}
              className={buttonClassName("secondary", "px-3 sm:px-4")}
            >
              <Users aria-hidden="true" className="size-5" />
              <span className="max-sm:sr-only">Team</span>
            </Link>
            <Link
              href={routes.shop}
              className={buttonClassName("secondary", "px-3 sm:px-4")}
            >
              <Store aria-hidden="true" className="size-5" />
              <span className="max-sm:sr-only">Shop</span>
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className={buttonClassName("secondary", "px-3 sm:px-4")}
              >
                Sign out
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
