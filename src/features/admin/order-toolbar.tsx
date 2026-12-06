import { Search, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { inputClassName } from "@/components/ui/field";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { pillClassName } from "@/components/ui/pill";
import type { OrderFilter, OrderOverview } from "@/lib/db";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { FILTER_LABELS } from "./messages";
import { ORDER_FILTERS } from "./search";

/** How many orders each tab holds, from the overview counts. */
function tabCount(filter: OrderFilter, counts: OrderOverview["counts"]) {
  switch (filter) {
    case "open":
      return counts.new + counts.confirmed;
    case "all":
      return (
        counts.new + counts.confirmed + counts.delivered + counts.cancelled
      );
    default:
      return counts[filter];
  }
}

/**
 * Search (a ref, a name, a town or a pincode) and the status tabs. A plain
 * GET form: works before the page's script loads; next/form makes it a
 * client navigation after.
 */
export function OrderToolbar({
  filter,
  q,
  counts,
}: {
  filter: OrderFilter;
  q: string;
  counts: OrderOverview["counts"] | null;
}) {
  return (
    <div className="space-y-3">
      <Form action={routes.admin} role="search" className="relative">
        {filter !== "open" && (
          <input type="hidden" name="status" value={filter} />
        )}
        <label htmlFor="order-search" className="sr-only">
          Search orders
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-(--heading)"
        />
        <input
          id="order-search"
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Ref, name, town or pincode"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className={cn(
            inputClassName,
            "pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden",
          )}
        />
        {q && (
          <Link
            href={routes.adminView({ status: filter })}
            aria-label="Clear search"
            className={iconButtonClassName(
              "absolute top-1/2 right-0 -translate-y-1/2",
            )}
          >
            <X aria-hidden="true" className="size-5" />
          </Link>
        )}
      </Form>

      <nav aria-label="Order status">
        <ul className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          {ORDER_FILTERS.map((tab) => {
            const active = tab === filter;
            return (
              <li key={tab} className="shrink-0">
                <Link
                  href={routes.adminView({ status: tab, q })}
                  aria-current={active ? "page" : undefined}
                  className={pillClassName({
                    interactive: true,
                    active,
                    className: "gap-2 px-4",
                  })}
                >
                  {FILTER_LABELS[tab]}
                  {counts && (
                    <span className="lining-nums tabular-nums opacity-80">
                      {tabCount(tab, counts)}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
