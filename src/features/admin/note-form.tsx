"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { describedBy, inputClassName } from "@/components/ui/field";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { cn } from "@/lib/utils/cn";
import { addNoteAction } from "./actions";
import { ACTION_PROBLEMS, NOTE_MAX } from "./messages";

/**
 * A private note for the order's history ("Paid by UPI", "gold ribbon").
 * Only the team sees notes. Key it by ref, so a draft doesn't follow you
 * to another order.
 */
export function NoteForm({ orderRef }: { orderRef: string }) {
  const id = useId();
  const [body, setBody] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    if (!body.trim()) {
      setProblem(ACTION_PROBLEMS.emptyNote);
      return;
    }
    startTransition(async () => {
      const result = await addNoteAction({ ref: orderRef, body });
      if (result.ok) {
        setBody("");
        setProblem(null);
      } else {
        setProblem(ACTION_PROBLEMS[result.problem]);
      }
    });
  }

  const nearLimit = body.length > NOTE_MAX - 100;
  return (
    <form noValidate onSubmit={save} className="space-y-3">
      <label htmlFor={id} className={eyebrowClassName}>
        Private note
      </label>
      <textarea
        id={id}
        value={body}
        onChange={(event) => {
          setBody(event.target.value);
          setProblem(null);
        }}
        maxLength={NOTE_MAX}
        rows={2}
        placeholder="Only the team sees this, e.g. paid by UPI"
        aria-invalid={problem ? true : undefined}
        aria-describedby={describedBy(id, {
          error: problem ?? undefined,
          also: [nearLimit && `${id}-count`],
        })}
        className={cn(inputClassName, "min-h-20 resize-y")}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "Adding…" : "Add note"}
        </Button>
        {problem && (
          <p
            id={`${id}-error`}
            role="alert"
            className="text-small font-semibold text-(--accent-text)"
          >
            {problem}
          </p>
        )}
        {nearLimit && (
          <p id={`${id}-count`} className="text-small lining-nums tabular-nums">
            {NOTE_MAX - body.length} characters left
          </p>
        )}
      </div>
    </form>
  );
}
