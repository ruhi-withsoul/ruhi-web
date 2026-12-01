import Link from "next/link";
import { Suspense, type MouseEventHandler, type ReactNode } from "react";
import { SiteLink } from "@/components/ui/site-link";
import type { ResolvedLink } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { CurrentLink } from "./current-link";

/** Header nav label style. The current page gets a gold hairline underline. */
export const navLinkClassName = cn(
  "inline-flex min-h-11 items-center font-body text-label font-semibold tracking-label text-(--fg) uppercase",
  "decoration-(color:--rule) decoration-1 underline-offset-8 transition-colors duration-(--duration-fast) ease-brand",
  "hover:text-(--heading) hover:underline aria-[current=page]:text-(--heading) aria-[current=page]:underline",
);

type NavLinkProps = {
  link: ResolvedLink;
  className?: string;
  children?: ReactNode;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

/**
 * A menu link. Site links mark the current page with aria-current. The
 * pathname is unknown while prerendering pages whose params aren't built
 * ahead (cacheComponents), so the Suspense fallback is the same link
 * without aria-current; it is swapped in on the client.
 */
export function NavLink({ link, className, children, onClick }: NavLinkProps) {
  const content = children ?? link.label;
  if (link.external) {
    return (
      <SiteLink link={link} className={className} onClick={onClick}>
        {content}
      </SiteLink>
    );
  }
  return (
    <Suspense
      fallback={
        <Link href={link.href} className={className} onClick={onClick}>
          {content}
        </Link>
      }
    >
      <CurrentLink href={link.href} className={className} onClick={onClick}>
        {content}
      </CurrentLink>
    </Suspense>
  );
}
