"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, describedBy, inputClassName } from "@/components/ui/field";
import { INVITE_DONE, TEAM_NAME_MAX, TEAM_PROBLEMS } from "./messages";
import { inviteAdminAction } from "./team-actions";

type Status =
  | { kind: "idle" }
  | { kind: "done"; text: string }
  | { kind: "problem"; text: string; field: "email" | "name" | null };

/**
 * Invite someone as staff: their name (as the order history shows it) and
 * the email they sign in with. Owners only; the page doesn't render it for
 * staff.
 */
export function InviteForm() {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, startTransition] = useTransition();

  function invite(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    startTransition(async () => {
      const result = await inviteAdminAction({ email, name });
      if (result.ok) {
        const who = name.trim();
        setStatus({
          kind: "done",
          text:
            result.outcome === "added"
              ? INVITE_DONE.added(who)
              : INVITE_DONE.invited(who, email.trim().toLowerCase()),
        });
        setName("");
        setEmail("");
        return;
      }
      const field =
        result.problem === "badName"
          ? "name"
          : result.problem === "badEmail" || result.problem === "already"
            ? "email"
            : null;
      setStatus({
        kind: "problem",
        text: TEAM_PROBLEMS[result.problem],
        field,
      });
      if (field) document.getElementById(`${id}-${field}`)?.focus();
    });
  }

  const errorFor = (field: "email" | "name") =>
    status.kind === "problem" && status.field === field
      ? status.text
      : undefined;

  const input = (field: "email" | "name") => ({
    id: `${id}-${field}`,
    name: field,
    "aria-invalid": errorFor(field) ? true : undefined,
    "aria-describedby": describedBy(`${id}-${field}`, {
      error: errorFor(field),
    }),
    className: inputClassName,
  });

  return (
    <form noValidate onSubmit={invite} className="space-y-4">
      {/* Stacked: the form sits in the narrow card beside the team. */}
      <div className="space-y-4">
        <Field id={`${id}-name`} label="Name" error={errorFor("name")}>
          <input
            {...input("name")}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setStatus({ kind: "idle" });
            }}
            maxLength={TEAM_NAME_MAX}
            autoComplete="off"
            placeholder="As the order history shows it"
          />
        </Field>
        <Field id={`${id}-email`} label="Email" error={errorFor("email")}>
          <input
            {...input("email")}
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setStatus({ kind: "idle" });
            }}
            autoComplete="off"
            inputMode="email"
            placeholder="The one they sign in with"
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Inviting…" : "Send invite"}
        </Button>
        <p
          role="status"
          className={
            status.kind === "problem" && !status.field
              ? "text-small font-semibold text-(--accent-text)"
              : "text-small"
          }
        >
          {status.kind === "done" && status.text}
          {status.kind === "problem" && !status.field && status.text}
        </p>
      </div>
    </form>
  );
}
