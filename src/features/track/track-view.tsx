"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, describedBy, inputClassName } from "@/components/ui/field";
import { Heading } from "@/components/ui/heading";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { OrderCard } from "@/features/account/order-list";
import { PHONE_MAX } from "@/features/checkout/details";
import { formatShortDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils/cn";
import { findOrderAction, type FindOrderResult } from "./actions";
import {
  checkTrack,
  type TrackDraft,
  type TrackErrors,
  type TrackField,
} from "./details";
import { TRACK_HELP, TRACK_PROBLEMS } from "./messages";
import { OrderTracker } from "./order-tracker";
import { cancelledAt, trackSteps } from "./steps";

/** "RUHI-7K3M" is 9 characters; a little room for spaces as typed. */
const REF_MAX = 12;

/**
 * Find an order by its reference and the phone given at checkout, then
 * show how far along it is. `?ref=` (from the thank-you page) fills the
 * reference in. Nothing is kept: the phone never goes in the URL.
 */
export function TrackView({ whatsappUrl }: { whatsappUrl: string }) {
  const id = useId();
  const fieldId = (field: TrackField) => `${id}-${field}`;
  const params = useSearchParams();
  const [draft, setDraft] = useState<TrackDraft>(() => ({
    ref: params.get("ref")?.slice(0, REF_MAX) ?? "",
    phone: "",
  }));
  const [tried, setTried] = useState(false);
  const [errors, setErrors] = useState<TrackErrors>({});
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<FindOrderResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // A new answer: move focus to it, so it is read out and in view.
  useEffect(() => {
    const answered = result && (result.ok || result.problem !== "invalid");
    if (answered) resultRef.current?.focus();
  }, [result]);

  function update(field: TrackField, value: string) {
    const next = { ...draft, [field]: value };
    setDraft(next);
    if (tried) {
      const check = checkTrack(next);
      setErrors(check.ok ? {} : check.errors);
    }
  }

  function showErrors(found: TrackErrors) {
    setErrors(found);
    const first = (["ref", "phone"] as const).find((field) => found[field]);
    if (first) document.getElementById(fieldId(first))?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setTried(true);
    const check = checkTrack(draft);
    if (!check.ok) return showErrors(check.errors);
    setErrors({});
    setPending(true);
    try {
      const found = await findOrderAction(draft);
      if (!found.ok && found.problem === "invalid") showErrors(found.errors);
      setResult(found);
    } catch {
      setResult({ ok: false, problem: "failed" });
    } finally {
      setPending(false);
    }
  }

  const input = (field: TrackField) => ({
    id: fieldId(field),
    name: field,
    value: draft[field],
    onChange: (event: { target: { value: string } }) =>
      update(field, event.target.value),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": describedBy(fieldId(field), {
      hint: true,
      error: errors[field],
    }),
  });

  return (
    <div className="space-y-10">
      <form noValidate onSubmit={submit} className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field
            id={fieldId("ref")}
            label="Order reference"
            hint="In your WhatsApp message to us, e.g. RUHI-7K3M."
            error={errors.ref}
          >
            <input
              {...input("ref")}
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={REF_MAX}
              className={cn(inputClassName, "uppercase tabular-nums")}
            />
          </Field>
          <Field
            id={fieldId("phone")}
            label="Mobile number"
            hint="The one you gave when you ordered."
            error={errors.phone}
          >
            <input
              {...input("phone")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={PHONE_MAX}
              className={cn(inputClassName, "tabular-nums")}
            />
          </Field>
        </div>
        <Button
          type="submit"
          aria-disabled={pending || undefined}
          className={cn("w-full sm:w-auto", pending && "cursor-wait")}
        >
          <Search aria-hidden="true" className="size-5" />
          {pending ? "Looking…" : "Find my order"}
        </Button>
      </form>

      <div
        ref={resultRef}
        tabIndex={-1}
        aria-live="polite"
        className="outline-none"
      >
        {result && <Answer result={result} whatsappUrl={whatsappUrl} />}
      </div>

      {!result?.ok && <p className="text-small">{TRACK_HELP}</p>}
    </div>
  );
}

function Answer({
  result,
  whatsappUrl,
}: {
  result: FindOrderResult;
  whatsappUrl: string;
}) {
  if (!result.ok) {
    if (result.problem === "invalid") return null;
    return (
      <Card className="space-y-4">
        <p role="alert" className="font-semibold text-(--accent-text)">
          {TRACK_PROBLEMS[result.problem]}
        </p>
        {result.problem === "notFound" && (
          <WhatsAppButton href={whatsappUrl} variant="secondary" />
        )}
      </Card>
    );
  }

  const { order } = result;
  const steps = trackSteps(order);
  const cancelled = order.status === "cancelled" ? cancelledAt(order) : null;
  return (
    <section aria-labelledby="tracked-heading" className="space-y-6">
      <Heading as="h2" size="h3" id="tracked-heading">
        Your order
      </Heading>
      <Card>
        {steps ? (
          <OrderTracker steps={steps} />
        ) : (
          <div className="space-y-4">
            <p>
              This order was cancelled
              {cancelled && ` on ${formatShortDateTime(new Date(cancelled))}`}.
              If that is not what you expected, please message us.
            </p>
            <WhatsAppButton href={whatsappUrl} variant="secondary" />
          </div>
        )}
      </Card>
      <ul>
        <OrderCard order={order} />
      </ul>
    </section>
  );
}
