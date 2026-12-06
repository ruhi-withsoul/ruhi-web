import type { OrderDetail } from "@/lib/db";
import { formatShortDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils/cn";
import { STATUS_EVENT_LABELS } from "./messages";

/**
 * What happened to an order, newest first, ending with "Placed". Status
 * changes are one line; notes are quoted in a soft panel. "by" is left
 * out when the change came from outside the site.
 */
export function OrderHistory({ order }: { order: OrderDetail }) {
  const entries = [...order.history].reverse();
  return (
    <ol className="relative space-y-4 border-l border-(--rule) pl-5">
      {entries.map((event, index) => (
        <li key={index} className="relative">
          <Dot strong={event.kind === "status"} />
          {event.kind === "status" ? (
            <p>
              <span className="font-semibold">
                {STATUS_EVENT_LABELS[event.status]}
              </span>
              {event.by && ` by ${event.by}`}
              <When at={event.at} />
            </p>
          ) : (
            <div className="space-y-1">
              <p className="rounded-brand bg-blush px-4 py-2 whitespace-pre-line">
                {event.body}
              </p>
              <p className="text-small">
                Note{event.by && ` by ${event.by}`}
                <When at={event.at} />
              </p>
            </div>
          )}
        </li>
      ))}
      <li className="relative">
        <Dot strong />
        <p>
          <span className="font-semibold">Placed</span>
          {order.hasAccount ? " by a signed-in customer" : " as a guest"}
          <When at={order.placedAt} />
        </p>
      </li>
    </ol>
  );
}

function When({ at }: { at: string }) {
  return (
    <>
      {" · "}
      <time dateTime={at} className="text-small lining-nums tabular-nums">
        {formatShortDateTime(new Date(at))}
      </time>
    </>
  );
}

/** The marker on the timeline's line. */
function Dot({ strong }: { strong: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute top-[0.55em] -left-[1.6rem] size-2.5 rounded-full border border-(--heading)",
        strong ? "bg-(--heading)" : "bg-(--bg)",
      )}
    />
  );
}
