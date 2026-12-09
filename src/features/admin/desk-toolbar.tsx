import { Search, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { inputClassName } from "@/components/ui/field";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { pillClassName } from "@/components/ui/pill";
import { cn } from "@/lib/utils/cn";

type DeskToolbarProps<F extends string> = {
  /** The desk's path, where the search form goes. */
  action: string;
  /** The tabs, in order, and what each is called. */
  filters: readonly F[];
  labels: Record<F, string>;
  filter: F;
  /** The tab the desk opens on: left out of the URL. */
  defaultFilter: F;
  q: string;
  /** How many each tab holds; null hides the numbers. */
  counts: Record<F, number> | null;
  /** The desk with a tab and a search. */
  hrefFor: (view: { status: F; q?: string }) => string;
  /** e.g. "Search orders". */
  searchLabel: string;
  placeholder: string;
  /** For the status tabs' landmark, e.g. "Order status". */
  tabsLabel: string;
};

/**
 * Search and the status tabs, for the orders and enquiries desks. A plain
 * GET form: works before the page's script loads; next/form makes it a
 * client navigation after.
 */
export function DeskToolbar<F extends string>({
  action,
  filters,
  labels,
  filter,
  defaultFilter,
  q,
  counts,
  hrefFor,
  searchLabel,
  placeholder,
  tabsLabel,
}: DeskToolbarProps<F>) {
  const searchId = `${action.replaceAll("/", "-").slice(1)}-search`;
  return (
    <div className="space-y-3">
      <Form action={action} role="search" className="relative">
        {filter !== defaultFilter && (
          <input type="hidden" name="status" value={filter} />
        )}
        <label htmlFor={searchId} className="sr-only">
          {searchLabel}
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-(--heading)"
        />
        <input
          id={searchId}
          type="search"
          name="q"
          defaultValue={q}
          placeholder={placeholder}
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
            href={hrefFor({ status: filter })}
            aria-label="Clear search"
            className={iconButtonClassName(
              "absolute top-1/2 right-0 -translate-y-1/2",
            )}
          >
            <X aria-hidden="true" className="size-5" />
          </Link>
        )}
      </Form>

      <nav aria-label={tabsLabel}>
        <ul className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          {filters.map((tab) => {
            const active = tab === filter;
            return (
              <li key={tab} className="shrink-0">
                <Link
                  href={hrefFor({ status: tab, q })}
                  aria-current={active ? "page" : undefined}
                  className={pillClassName({
                    interactive: true,
                    active,
                    className: "gap-2 px-4",
                  })}
                >
                  {labels[tab]}
                  {counts && (
                    <span className="lining-nums tabular-nums opacity-80">
                      {counts[tab]}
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
