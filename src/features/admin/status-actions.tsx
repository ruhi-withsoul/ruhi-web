"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { EnquiryStatus, OrderStatus } from "@/lib/db";
import { cn } from "@/lib/utils/cn";
import {
  setEnquiryStatusAction,
  setStatusAction,
  type AdminActionResult,
} from "./actions";
import {
  ACTION_PROBLEMS,
  ENQUIRY_DONE,
  ENQUIRY_STATUS_LABELS,
  STATUS_DONE,
  STATUS_LABELS,
} from "./messages";
import {
  ENQUIRY_MOVES,
  STATUS_MOVES,
  type StatusMove,
  type StatusMoves,
} from "./transitions";

/** What each desk's buttons do and say. */
type Desk<S extends string> = {
  moves: StatusMoves<S>;
  labels: Record<S, string>;
  done: Record<S, string>;
  action: (input: {
    ref: string;
    from: S;
    to: S;
  }) => Promise<AdminActionResult>;
};

const DESKS = {
  orders: {
    moves: STATUS_MOVES,
    labels: STATUS_LABELS,
    done: STATUS_DONE,
    action: setStatusAction,
  } satisfies Desk<OrderStatus>,
  enquiries: {
    moves: ENQUIRY_MOVES,
    labels: ENQUIRY_STATUS_LABELS,
    done: ENQUIRY_DONE,
    action: setEnquiryStatusAction,
  } satisfies Desk<EnquiryStatus>,
};

type Message<S extends string> =
  | { kind: "done"; from: S; to: S }
  | { kind: "undone" }
  | { kind: "problem"; text: string };

type StatusActionsProps =
  | { desk: "orders"; refId: string; status: OrderStatus }
  | { desk: "enquiries"; refId: string; status: EnquiryStatus };

/**
 * The next steps for an order or enquiry as buttons, main one first.
 * Cancelling or closing asks once more. After a change: what happened,
 * with Undo. The action refreshes the page, so `status` arrives already
 * changed. Key it by ref, so its messages don't follow you elsewhere.
 */
export function StatusActions(props: StatusActionsProps) {
  // One desk's settings; the union is narrowed by `desk`.
  const desk = DESKS[props.desk] as Desk<string>;
  return <Actions desk={desk} refId={props.refId} status={props.status} />;
}

function Actions<S extends string>({
  desk,
  refId,
  status,
}: {
  desk: Desk<S>;
  refId: string;
  status: S;
}) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<StatusMove<S> | null>(null);
  const [message, setMessage] = useState<Message<S> | null>(null);

  function move(from: S, to: S, undo = false) {
    setConfirming(null);
    startTransition(async () => {
      const result = await desk.action({ ref: refId, from, to });
      if (result.ok) {
        setMessage(undo ? { kind: "undone" } : { kind: "done", from, to });
      } else {
        setMessage({ kind: "problem", text: ACTION_PROBLEMS[result.problem] });
      }
    });
  }

  function choose(choice: StatusMove<S>) {
    if (choice.confirm) setConfirming(choice);
    else move(status, choice.to);
  }

  return (
    <div className="space-y-3" aria-busy={pending || undefined}>
      {confirming ? (
        <div
          role="group"
          aria-label={confirming.confirm?.question}
          className="flex flex-wrap items-center gap-3"
        >
          <p className="font-semibold">{confirming.confirm?.question}</p>
          <Button
            onClick={() => move(status, confirming.to)}
            disabled={pending}
          >
            {confirming.confirm?.yes}
          </Button>
          <Button
            variant="secondary"
            onClick={() => setConfirming(null)}
            disabled={pending}
          >
            {confirming.confirm?.keep}
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {desk.moves[status].map((choice) => (
            <Button
              key={choice.to}
              variant={choice.primary ? "primary" : "secondary"}
              onClick={() => choose(choice)}
              disabled={pending}
            >
              {choice.label}
            </Button>
          ))}
        </div>
      )}

      <div
        role="status"
        className={cn(
          "flex min-h-11 flex-wrap items-center gap-x-3 text-small empty:hidden",
          message?.kind === "problem" && "font-semibold text-(--accent-text)",
        )}
      >
        {pending && <span>Saving…</span>}
        {!pending && message?.kind === "done" && (
          <>
            <span>{desk.done[message.to]}</span>
            <button
              type="button"
              onClick={() => move(message.to, message.from, true)}
              className="min-h-11 font-semibold text-(--heading) underline underline-offset-4"
            >
              Undo
              <span className="sr-only">
                {" "}
                (back to {desk.labels[message.from].toLowerCase()})
              </span>
            </button>
          </>
        )}
        {!pending && message?.kind === "undone" && <span>Undone.</span>}
        {!pending && message?.kind === "problem" && <span>{message.text}</span>}
      </div>
    </div>
  );
}
