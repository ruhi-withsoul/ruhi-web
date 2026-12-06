"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { TEAM_PROBLEMS } from "./messages";
import type { TeamActionResult } from "./team-actions";

/**
 * A quiet button that asks once more before it acts: "Remove" → "Remove
 * Anjali? Yes / Keep". `action` is a server action already bound to its
 * row; it refreshes the page, so on success this row simply goes away.
 */
export function ConfirmAction({
  label,
  question,
  confirmLabel,
  action,
}: {
  /** e.g. "Remove", with the row's name for screen readers in `question`. */
  label: string;
  question: string;
  confirmLabel: string;
  action: () => Promise<TeamActionResult>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function act() {
    startTransition(async () => {
      const result = await action();
      setConfirming(false);
      setProblem(result.ok ? null : TEAM_PROBLEMS[result.problem]);
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {confirming ? (
        <div
          role="group"
          aria-label={question}
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <p className="font-semibold">{question}</p>
          <Button onClick={act} disabled={pending}>
            {pending ? "Saving…" : confirmLabel}
          </Button>
          <Button
            variant="secondary"
            onClick={() => setConfirming(false)}
            disabled={pending}
          >
            Keep
          </Button>
        </div>
      ) : (
        <Button
          variant="secondary"
          aria-label={question.replace(/\?$/, "")}
          onClick={() => {
            setProblem(null);
            setConfirming(true);
          }}
        >
          {label}
        </Button>
      )}
      {problem && (
        <p
          role="alert"
          className="basis-full text-right text-small font-semibold text-(--accent-text)"
        >
          {problem}
        </p>
      )}
    </div>
  );
}
