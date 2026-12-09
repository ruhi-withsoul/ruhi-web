import type { DeskEvent } from "@/lib/db";
import { formatShortDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils/cn";

/**
 * What happened to an order or enquiry, newest first, ending with when it
 * came in. Status changes are one line; notes are quoted in a soft panel.
 * "by" is left out when the change came from outside the site.
 */
export function DeskHistory<S extends string>({
  history,
  labels,
  placedAt,
  hasAccount,
  placedLabel = "Placed",
}: {
  /** Oldest first. */
  history: readonly DeskEvent<S>[];
  /** What each status change says, e.g. "Confirmed". */
  labels: Record<S, string>;
  /** ISO 8601. */
  placedAt: string;
  hasAccount: boolean;
  /** The first entry, e.g. "Placed" or "Sent". */
  placedLabel?: string;
}) {
  const entries = [...history].reverse();
  return (
    <ol className="relative space-y-4 border-l border-(--rule) pl-5">
      {entries.map((event, index) => (
        <li key={index} className="relative">
          <Dot strong={event.kind === "status"} />
          {event.kind === "status" ? (
            <p>
              <span className="font-semibold">{labels[event.status]}</span>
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
          <span className="font-semibold">{placedLabel}</span>
          {hasAccount ? " by a signed-in customer" : " as a guest"}
          <When at={placedAt} />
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
