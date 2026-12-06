"use client";

import { Menu, UserRound, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { useModalDialog } from "@/hooks/use-modal-dialog";
import { ArchPattern } from "@/components/brand/arch-pattern";
import { Eyebrow } from "@/components/ui/eyebrow";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { quietLinkClassName } from "@/components/ui/quiet-link-class";
import { sheetClassName } from "@/components/ui/sheet-class";
import { routes } from "@/lib/routes";
import type { NavItem } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { NavLink } from "./nav-link";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

type MobileMenuProps = {
  nav: NavItem[];
  deliveryNote: string;
  whatsappUrl: string;
};

const menuLinkClassName =
  "flex min-h-11 items-center font-display text-h3 font-bold text-(--heading) decoration-(color:--rule) decoration-1 underline-offset-8 aria-[current=page]:underline";

/**
 * The menu below lg: a button that opens a modal sheet from the left
 * (`useModalDialog`). Closes on link click; focus returns to the button.
 */
export function MobileMenu({
  nav,
  deliveryNote,
  whatsappUrl,
}: MobileMenuProps) {
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  const sheet = useModalDialog({
    onClosed: () => {
      setOpen(false);
      button.current?.focus();
    },
  });
  const close = sheet.close;
  const show = () => {
    sheet.show();
    setOpen(true);
  };

  const groups = nav.filter((item) => item.children.length > 0);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={show}
        className={iconButtonClassName()}
      >
        <Menu aria-hidden="true" className="size-6" />
      </button>

      <dialog
        {...sheet.dialogProps}
        id={dialogId}
        aria-label="Menu"
        className={sheetClassName(
          "inset-y-0 right-auto left-0 w-[min(100%-3rem,24rem)] border-r border-(--rule)",
          "-translate-x-4 open:translate-x-0 starting:open:-translate-x-4",
        )}
      >
        <div className="relative flex min-h-full flex-col px-6 pt-4 pb-8">
          <ArchPattern className="absolute inset-0 -z-10" />

          <div className="flex justify-end">
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className={iconButtonClassName("-mr-2")}
            >
              <X aria-hidden="true" className="size-6" />
            </button>
          </div>

          <nav aria-label="Main" className="mt-4 space-y-10">
            <div>
              <Eyebrow as="h2">Menu</Eyebrow>
              <ul className="mt-3 space-y-1">
                {nav.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      link={item}
                      onClick={close}
                      className={menuLinkClassName}
                    />
                  </li>
                ))}
              </ul>
            </div>

            {groups.map((group) => (
              <div key={group.href}>
                <Eyebrow as="h2">{group.label}</Eyebrow>
                <ul className="mt-3 space-y-1">
                  {group.children.map((child) => (
                    <li key={child.href}>
                      <NavLink
                        link={child}
                        onClick={close}
                        className={cn(menuLinkClassName, "text-h4")}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="mt-auto space-y-4 pt-12">
            {/* Always here: on the narrowest phones the header has no room for it. */}
            <NavLink
              link={{
                label: "Your account",
                href: routes.account,
                external: false,
              }}
              onClick={close}
              className={quietLinkClassName()}
            >
              <UserRound aria-hidden="true" className="size-5" />
              Your account
            </NavLink>
            <p>{deliveryNote}</p>
            <WhatsAppButton href={whatsappUrl} className="w-full" />
          </div>
        </div>
      </dialog>
    </>
  );
}
