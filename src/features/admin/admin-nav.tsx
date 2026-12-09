import {
  ClipboardList,
  MessagesSquare,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CurrentLink } from "@/components/layout/current-link";
import { navLinkClassName } from "@/components/layout/nav-link";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";

const DESKS: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: routes.admin, label: "Orders", Icon: ClipboardList },
  { href: routes.adminEnquiries, label: "Enquiries", Icon: MessagesSquare },
  { href: routes.adminTeam, label: "Team", Icon: Users },
];

const linkClassName = cn(navLinkClassName, "gap-2 whitespace-nowrap");

/**
 * The team's desks as tabs in the plum bar, the open one underlined in
 * gold. The layout is static, so the current desk is marked on the client
 * (CurrentLink); until then the same links show without the mark.
 */
export function AdminNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Desks" className={className}>
      <ul className="-mx-4 scrollbar-none flex gap-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {DESKS.map(({ href, label, Icon }) => {
          const content = (
            <>
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              {label}
            </>
          );
          return (
            <li key={href} className="shrink-0">
              <Suspense
                fallback={
                  <Link href={href} className={linkClassName}>
                    {content}
                  </Link>
                }
              >
                <CurrentLink href={href} className={linkClassName}>
                  {content}
                </CurrentLink>
              </Suspense>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
