import type { EnquiryStatus, OrderStatus } from "@/lib/db";
import { cn } from "@/lib/utils/cn";
import { ENQUIRY_STATUS_LABELS, STATUS_LABELS } from "./messages";

/* Strongest for what needs doing, quietest for what's finished. */
const LOOKS = {
  todo: "border-(--btn-bg) bg-(--btn-bg) text-(--btn-fg)",
  going: "border-(--heading) text-(--heading)",
  done: "border-transparent bg-(--heading)/10 text-(--fg)",
  stopped: "border-dashed border-(--fg)/50 text-(--fg)",
} as const;

const ORDER_LOOKS: Record<OrderStatus, keyof typeof LOOKS> = {
  new: "todo",
  confirmed: "going",
  ready: "going",
  dispatched: "going",
  delivered: "done",
  cancelled: "stopped",
};

const ENQUIRY_LOOKS: Record<EnquiryStatus, keyof typeof LOOKS> = {
  new: "todo",
  replied: "going",
  booked: "done",
  closed: "stopped",
};

type StatusBadgeProps =
  | { desk: "orders"; status: OrderStatus }
  | { desk: "enquiries"; status: EnquiryStatus };

/** An order's or enquiry's status as a small pill. */
export function StatusBadge(props: StatusBadgeProps) {
  const [label, look] =
    props.desk === "orders"
      ? [STATUS_LABELS[props.status], ORDER_LOOKS[props.status]]
      : [ENQUIRY_STATUS_LABELS[props.status], ENQUIRY_LOOKS[props.status]];
  return (
    <span
      className={cn(
        "inline-flex min-h-7 shrink-0 items-center rounded-full border px-3 whitespace-nowrap",
        "font-body text-small leading-none font-semibold",
        LOOKS[look],
      )}
    >
      {label}
    </span>
  );
}
