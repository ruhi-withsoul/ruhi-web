import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { opensInNewTab, type ResolvedLink } from "@/lib/routes";

type SiteLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  link: Pick<ResolvedLink, "href" | "external">;
};

/**
 * Renders a resolved link: next/link for site paths, a plain <a> for
 * off-site ones (web addresses open in a new tab). Children default to
 * nothing, so pass the label (or use `link.label`) yourself.
 */
export function SiteLink({ link, ...props }: SiteLinkProps) {
  if (!link.external) return <Link href={link.href} {...props} />;
  const newTab = opensInNewTab(link.href);
  return (
    <a
      href={link.href}
      {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
      {...props}
    />
  );
}
