import { MessageCircle } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Button, type ButtonVariant } from "./button";

type WhatsAppButtonProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "href" | "target" | "rel"
> & {
  /** A wa.me link, from `buildWhatsAppUrl` or `site.whatsappUrl`. */
  href: string;
  variant?: ButtonVariant;
  /** Defaults to "Message us on WhatsApp". */
  children?: ReactNode;
};

/** A button that opens a WhatsApp chat in a new tab, with its icon. */
export function WhatsAppButton({
  children = "Message us on WhatsApp",
  ...props
}: WhatsAppButtonProps) {
  return (
    <Button newTab {...props}>
      <MessageCircle aria-hidden="true" className="size-5 shrink-0" />
      {children}
    </Button>
  );
}
