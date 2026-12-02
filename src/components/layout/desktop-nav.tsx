import type { NavItem } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { NavDisclosure } from "./nav-disclosure";
import { NavLink, navLinkClassName } from "./nav-link";

/** The main menu at lg and up. Items with sub-links become disclosures. */
export function DesktopNav({
  items,
  className,
}: {
  items: NavItem[];
  className?: string;
}) {
  return (
    <nav aria-label="Main" className={className}>
      <ul className={cn("flex items-center gap-8 xl:gap-10")}>
        {items.map((item) => (
          <li key={item.href}>
            {item.children.length > 0 ? (
              <NavDisclosure item={item} />
            ) : (
              <NavLink link={item} className={navLinkClassName} />
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
