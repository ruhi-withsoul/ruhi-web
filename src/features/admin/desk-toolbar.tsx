import { Search, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { inputClassName } from "@/components/ui/field";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { pillClassName } from "@/components/ui/pill";
import { Section } from "@/components/ui/section";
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
  /** How many the search found in this tab; null when it didn't load. */
  matches?: number | null;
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
  matches = null,
}: DeskToolbarProps<F>) {
  const searchId = `${action.replaceAll("/", "-").slice(1)}-search`;
  return (
    // One blush panel: search and the tabs read as a single control.
    <Section
      as="div"
      tone="blush"
      className="space-y-3 rounded-brand p-3 sm:p-4"
    >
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
            "bg-cream pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden",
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
        {/* Phones: one row that scrolls. From lg: an even grid, two across
            (three don't fit the list's column). */}
        <ul className="-mx-3 scrollbar-none flex gap-2 overflow-x-auto px-3 sm:-mx-4 sm:px-4 lg:mx-0 lg:grid lg:grid-cols-2 lg:px-0">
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
                    className: cn(
                      "w-full justify-between gap-2 px-4",
                      !active && "bg-cream",
                    ),
                  })}
                >
                  {labels[tab]}
                  {counts && (
                    <span
                      className={cn(
                        "min-w-6 rounded-full px-1.5 text-center leading-6 lining-nums tabular-nums",
                        active ? "bg-(--btn-fg)/20" : "bg-(--heading)/10",
                      )}
                    >
                      {counts[tab]}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* None found: the list says so itself. */}
      {q && matches !== null && matches > 0 && (
        <p role="status" className="text-small">
          {matches === 1 ? "1 match" : `${matches} matches`} for &ldquo;{q}
          &rdquo;
        </p>
      )}
    </Section>
  );
}
