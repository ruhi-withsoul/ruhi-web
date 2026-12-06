import type { OrderStatus } from "@/lib/db";
import { cn } from "@/lib/utils/cn";
import { STATUS_LABELS } from "./messages";

/* Strongest for what needs doing (new), quietest for what's finished. */
const looks: Record<OrderStatus, string> = {
  new: "border-(--btn-bg) bg-(--btn-bg) text-(--btn-fg)",
  confirmed: "border-(--heading) text-(--heading)",
  delivered: "border-transparent bg-(--heading)/10 text-(--fg)",
  cancelled: "border-dashed border-(--fg)/50 text-(--fg)",
};

/** An order's status as a small pill. */
export function StatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 shrink-0 items-center rounded-full border px-3 whitespace-nowrap",
        "font-body text-small leading-none font-semibold",
        looks[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
