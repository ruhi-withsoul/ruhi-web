import { MessageCircle, UserRound } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { BagButton } from "@/features/cart/bag-button";
import { Container } from "@/components/ui/container";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { NEW_TAB, routes } from "@/lib/routes";
import type { Site } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { DesktopNav } from "./desktop-nav";
import { MobileMenu } from "./mobile-menu";
import { StickyHeader } from "./sticky-header";

/**
 * Site header. Below lg: menu · wordmark · WhatsApp, account + bag (the
 * account link moves into the menu below 360px). lg and up: wordmark ·
 * nav · WhatsApp, account + bag. The account link never
 * reads the session (the header stays static); /account decides.
 * Server-rendered; only the menu, the Shop dropdown, active links, the bag
 * and the scroll hairline are client leaves.
 */
export function Header({ site }: { site: Site }) {
  return (
    <StickyHeader>
      <Container className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-4 py-2">
        <div className="col-start-1 row-start-1 lg:hidden">
          <MobileMenu
            nav={site.nav}
            deliveryNote={site.deliveryNote}
            whatsappUrl={site.whatsappUrl}
          />
        </div>

        <Link
          href={routes.home}
          className="col-start-2 row-start-1 justify-self-center rounded-brand lg:col-start-1 lg:justify-self-start"
        >
          <Logo
            variant="word"
            tone="maroon"
            width={120}
            displayWidth="var(--header-logo, 5.5rem)"
            priority
            title="Ruhi home"
          />
        </Link>

        <DesktopNav
          items={site.nav}
          className="col-start-2 row-start-1 hidden lg:block"
        />

        <div className="col-start-3 row-start-1 flex items-center gap-1 justify-self-end">
          <a
            href={site.whatsappUrl}
            {...NEW_TAB}
            aria-label="Message us on WhatsApp"
            className={iconButtonClassName("xl:w-auto xl:gap-2 xl:px-3")}
          >
            <MessageCircle aria-hidden="true" className="size-6" />
            <span
              className={cn(
                "hidden font-body text-body font-semibold xl:inline",
              )}
            >
              WhatsApp
            </span>
          </a>
          {/* Below 360px it would squeeze the wordmark under 80px (brand
              rule); the menu has the same link. */}
          <Link
            href={routes.account}
            aria-label="Your account"
            className={iconButtonClassName("max-[359px]:hidden")}
          >
            <UserRound aria-hidden="true" className="size-6" />
          </Link>
          {/* Fixed 44px slot: the count appears after mount without a shift. */}
          <div data-slot="cart" className="size-11 shrink-0">
            <BagButton />
          </div>
        </div>
      </Container>
    </StickyHeader>
  );
}
