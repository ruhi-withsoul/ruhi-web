"use client";

import { Menu, MessageCircle, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { ArchPattern } from "@/components/brand/arch-pattern";
import { buttonClassName } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import type { NavItem } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { NavLink } from "./nav-link";

type MobileMenuProps = {
  nav: NavItem[];
  deliveryNote: string;
  whatsappUrl: string;
};

const menuLinkClassName =
  "flex min-h-11 items-center font-display text-h3 font-bold text-(--heading) decoration-(color:--rule) decoration-1 underline-offset-8 aria-[current=page]:underline";

/**
 * The menu below lg: a button that opens a native modal <dialog> as a
 * full-height sheet. The dialog gives focus trapping, Esc and the inert
 * page for free; this adds backdrop-tap close, body scroll lock, closing on
 * link click and returning focus to the button.
 */
export function MobileMenu({
  nav,
  deliveryNote,
  whatsappUrl,
}: MobileMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const dialogId = useId();

  const show = () => {
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
  };
  const close = () => dialog.current?.close();

  // Fires for every way of closing: Esc, backdrop, links, the close button.
  const onClose = () => {
    document.documentElement.style.overflow = "";
    setOpen(false);
    button.current?.focus();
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
        ref={dialog}
        id={dialogId}
        aria-label="Menu"
        onClose={onClose}
        // A click on the dialog element itself is a click on the backdrop:
        // the sheet's content fills the dialog box.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className={cn(
          "fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-[min(100%-3rem,24rem)] max-w-none p-0",
          "border-0 border-r border-(--rule) bg-(--bg) text-(--fg) backdrop:bg-plum/40",
          // Subtle fade and slide; reduced motion turns it off.
          "-translate-x-4 opacity-0 transition-[opacity,translate,overlay,display] transition-discrete duration-(--duration-base) ease-brand",
          "open:translate-x-0 open:opacity-100 starting:open:-translate-x-4 starting:open:opacity-0",
          "motion-reduce:transition-none",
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
            <p>{deliveryNote}</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClassName("primary", "w-full")}
            >
              <MessageCircle aria-hidden="true" className="size-5" />
              Message us on WhatsApp
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
