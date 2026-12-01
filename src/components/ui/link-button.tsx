import { opensInNewTab, type ResolvedLink } from "@/lib/routes";
import { Button, type ButtonProps } from "./button";

type LinkButtonProps = {
  link: ResolvedLink;
  variant?: ButtonProps["variant"];
  className?: string;
};

/** A CMS link as a button. Web addresses open in a new tab, like SiteLink. */
export function LinkButton({ link, variant, className }: LinkButtonProps) {
  const newTab = link.external && opensInNewTab(link.href);
  return (
    <Button
      href={link.href}
      variant={variant}
      className={className}
      {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {link.label}
    </Button>
  );
}
