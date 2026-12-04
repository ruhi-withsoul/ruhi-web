import type { ResolvedLink } from "@/lib/routes";
import { buttonClassName, type ButtonVariant } from "./button";
import { SiteLink } from "./site-link";

type LinkButtonProps = {
  link: ResolvedLink;
  variant?: ButtonVariant;
  className?: string;
};

/** A CMS link as a button: SiteLink's routing, Button's look. */
export function LinkButton({ link, variant, className }: LinkButtonProps) {
  return (
    <SiteLink link={link} className={buttonClassName(variant, className)}>
      {link.label}
    </SiteLink>
  );
}
