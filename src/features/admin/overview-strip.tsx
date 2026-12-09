import {
  CalendarClock,
  ClipboardCheck,
  PackageCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Section } from "@/components/ui/section";
import type { OrderOverview } from "@/lib/db";
import { OPEN_ORDER_STATUSES } from "@/lib/order-status";
import { formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { DUE_SOON_DAYS } from "./due";

type Tile = {
  label: string;
  value: string;
  detail: string;
  Icon: LucideIcon;
  href?: string;
  /** Needs attention: maroon instead of blush. */
  alert?: boolean;
};

/** How many orders have any of `statuses`. */
export function sumOf(
  counts: OrderOverview["counts"],
  statuses: readonly (keyof OrderOverview["counts"])[],
): number {
  return statuses.reduce((sum, status) => sum + counts[status], 0);
}

/** Four numbers at a glance: to confirm, due soon, open value, delivered. */
export function OverviewStrip({ overview }: { overview: OrderOverview }) {
  const open = sumOf(overview.counts, OPEN_ORDER_STATUSES);
  const tiles: Tile[] = [
    {
      label: "To confirm",
      Icon: ClipboardCheck,
      value: String(overview.counts.new),
      detail: overview.counts.new === 1 ? "new order" : "new orders",
      href: routes.adminView({ status: "new" }),
      alert: overview.counts.new > 0,
    },
    {
      label: "Due soon",
      Icon: CalendarClock,
      value: String(overview.dueSoon),
      detail:
        overview.overdue > 0
          ? `${overview.overdue} overdue`
          : `in the next ${DUE_SOON_DAYS} days`,
      href: routes.adminView({ status: "open" }),
      alert: overview.overdue > 0,
    },
    {
      label: "Open value",
      Icon: Wallet,
      value: formatPrice(overview.openValue),
      detail: `${open} open ${open === 1 ? "order" : "orders"}`,
    },
    {
      label: "Delivered",
      Icon: PackageCheck,
      value: String(overview.deliveredThisMonth),
      detail: "this month",
      href: routes.adminView({ status: "delivered" }),
    },
  ];

  return (
    <ul aria-label="Overview" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <li key={tile.label} className="flex">
          <OverviewTile tile={tile} />
        </li>
      ))}
    </ul>
  );
}

function OverviewTile({ tile }: { tile: Tile }) {
  const body = (
    <>
      {/* The icon is no taller than the label's line, so the skeleton holds; phones leave it out, the label needs the room. */}
      <span className="flex items-center justify-between gap-2 font-body text-label font-semibold tracking-label uppercase">
        {tile.label}
        <tile.Icon
          aria-hidden="true"
          className="size-[1.25em] shrink-0 text-(--accent-text) max-sm:hidden"
        />
      </span>
      <span className="mt-1 block font-display text-h3 font-bold text-(--heading) lining-nums tabular-nums">
        {tile.value}
      </span>
      <span className="block text-small">{tile.detail}</span>
    </>
  );
  const className = cn(
    "flex-1 rounded-brand px-4 py-3 sm:px-5 sm:py-4",
    tile.href &&
      "transition-colors duration-(--duration-fast) ease-brand hover:bg-(--heading)/10",
  );
  return (
    <Section
      as="div"
      tone={tile.alert ? "maroon" : "blush"}
      className="flex w-full rounded-brand"
    >
      {tile.href ? (
        <Link href={tile.href} className={className}>
          {body}
        </Link>
      ) : (
        <div className={className}>{body}</div>
      )}
    </Section>
  );
}
