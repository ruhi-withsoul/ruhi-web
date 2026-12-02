import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { BagButton } from "@/features/cart/bag-button";
import { Container } from "@/components/ui/container";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { routes } from "@/lib/routes";
import type { Site } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { DesktopNav } from "./desktop-nav";
import { MobileMenu } from "./mobile-menu";
import { StickyHeader } from "./sticky-header";

/**
 * Site header. Mobile: menu · wordmark · WhatsApp + bag. md and up:
 * wordmark · nav · WhatsApp + bag. Server-rendered; only the menu, the
 * Shop dropdown, active links, the bag and the scroll hairline are client
 * leaves.
 */
export function Header({ site }: { site: Site }) {
  return (
    <StickyHeader>
      <Container
        width="wide"
        className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-4 py-2"
      >
        <div className="col-start-1 row-start-1 md:hidden">
          <MobileMenu
            nav={site.nav}
            deliveryNote={site.deliveryNote}
            whatsappUrl={site.whatsappUrl}
          />
        </div>

        <Link
          href={routes.home}
          className="col-start-2 row-start-1 justify-self-center rounded-brand md:col-start-1 md:justify-self-start"
        >
          {/* 120px is the wordmark's minimum width (brand rules). */}
          <Logo
            variant="word"
            tone="maroon"
            width={120}
            priority
            title="Ruhi home"
          />
        </Link>

        <DesktopNav
          items={site.nav}
          className="col-start-2 row-start-1 hidden md:block"
        />

        <div className="col-start-3 row-start-1 flex items-center gap-1 justify-self-end">
          <a
            href={site.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message us on WhatsApp"
            className={iconButtonClassName("lg:w-auto lg:gap-2 lg:px-3")}
          >
            <MessageCircle aria-hidden="true" className="size-6" />
            <span
              className={cn(
                "hidden font-body text-label font-semibold tracking-label uppercase lg:inline",
              )}
            >
              WhatsApp
            </span>
          </a>
          {/* Fixed 44px slot: the count appears after mount without a shift. */}
          <div data-slot="cart" className="size-11 shrink-0">
            <BagButton />
          </div>
        </div>
      </Container>
    </StickyHeader>
  );
}
