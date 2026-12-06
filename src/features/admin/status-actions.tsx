"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { OrderStatus } from "@/lib/db";
import { cn } from "@/lib/utils/cn";
import { setStatusAction } from "./actions";
import { ACTION_PROBLEMS, STATUS_DONE, STATUS_LABELS } from "./messages";
import { STATUS_MOVES, type StatusMove } from "./transitions";

type Message =
  | { kind: "done"; from: OrderStatus; to: OrderStatus }
  | { kind: "undone" }
  | { kind: "problem"; text: string };

/**
 * The next steps for an order as buttons, main one first. Cancelling asks
 * once more. After a change: what happened, with Undo. The action
 * refreshes the page, so `status` arrives already changed.
 * Key it by ref, so its messages don't follow you to another order.
 */
export function StatusActions({
  orderRef,
  status,
}: {
  orderRef: string;
  status: OrderStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<StatusMove | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  function move(from: OrderStatus, to: OrderStatus, undo = false) {
    setConfirming(null);
    startTransition(async () => {
      const result = await setStatusAction({ ref: orderRef, from, to });
      if (result.ok) {
        setMessage(undo ? { kind: "undone" } : { kind: "done", from, to });
      } else {
        setMessage({ kind: "problem", text: ACTION_PROBLEMS[result.problem] });
      }
    });
  }

  function choose(choice: StatusMove) {
    if (choice.confirm) setConfirming(choice);
    else move(status, choice.to);
  }

  return (
    <div className="space-y-3" aria-busy={pending || undefined}>
      {confirming ? (
        <div
          role="group"
          aria-label="Confirm cancelling"
          className="flex flex-wrap items-center gap-3"
        >
          <p className="font-semibold">Cancel this order?</p>
          <Button
            onClick={() => move(status, confirming.to)}
            disabled={pending}
          >
            Yes, cancel it
          </Button>
          <Button
            variant="secondary"
            onClick={() => setConfirming(null)}
            disabled={pending}
          >
            Keep it
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {STATUS_MOVES[status].map((choice) => (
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
            <span>{STATUS_DONE[message.to]}</span>
            <button
              type="button"
              onClick={() => move(message.to, message.from, true)}
              className="min-h-11 font-semibold text-(--heading) underline underline-offset-4"
            >
              Undo
              <span className="sr-only">
                {" "}
                (back to {STATUS_LABELS[message.from].toLowerCase()})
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
