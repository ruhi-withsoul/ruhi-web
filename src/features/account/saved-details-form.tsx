"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, describedBy, inputClassName } from "@/components/ui/field";
import {
  NAME_MAX,
  PHONE_MAX,
  TOWN_MAX,
  savedForForm,
  type FieldErrors,
  type SavedDetails,
} from "@/features/checkout/details";
import { cn } from "@/lib/utils/cn";
import { accountLayoutClassName } from "./account-layout";
import { saveDetailsAction } from "./actions";

type Status =
  { kind: "idle" } | { kind: "saved" } | { kind: "error"; message: string };

/** Name, phone, town and pincode, filled in for them at checkout. */
export function SavedDetailsForm({ initial }: { initial: SavedDetails }) {
  const id = useId();
  const [details, setDetails] = useState<SavedDetails>(() =>
    savedForForm(initial),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, setPending] = useState(false);

  function update(field: keyof SavedDetails, value: string) {
    setDetails((current) => ({ ...current, [field]: value }));
    setStatus({ kind: "idle" });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    const result = await saveDetailsAction(details);
    setPending(false);
    setErrors(result.ok ? {} : (result.errors ?? {}));
    setStatus(
      result.ok
        ? { kind: "saved" }
        : { kind: "error", message: result.message },
    );
    if (!result.ok && result.errors) {
      const first = (["name", "phone", "town", "pincode"] as const).find(
        (field) => result.errors?.[field],
      );
      if (first) document.getElementById(`${id}-${first}`)?.focus();
    }
  }

  const input = (field: keyof SavedDetails) => ({
    id: `${id}-${field}`,
    name: field,
    value: details[field],
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": describedBy(`${id}-${field}`, { error: errors[field] }),
  });

  return (
    <form noValidate onSubmit={save} className="space-y-6">
      <Field id={`${id}-name`} label="Your name" error={errors.name}>
        <input
          {...input("name")}
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX}
          onChange={(event) => update("name", event.target.value)}
          className={inputClassName}
        />
      </Field>
      <Field id={`${id}-phone`} label="Mobile number" error={errors.phone}>
        <input
          {...input("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={PHONE_MAX}
          onChange={(event) => update("phone", event.target.value)}
          className={cn(inputClassName, "max-w-64 tabular-nums")}
        />
      </Field>
      {/* Town and pincode share a row where there is room. */}
      <div className={accountLayoutClassName.detailsRow}>
        <Field id={`${id}-town`} label="Town or city" error={errors.town}>
          <input
            {...input("town")}
            type="text"
            autoComplete="address-level2"
            maxLength={TOWN_MAX}
            onChange={(event) => update("town", event.target.value)}
            className={inputClassName}
          />
        </Field>
        <Field id={`${id}-pincode`} label="Pincode" error={errors.pincode}>
          <input
            {...input("pincode")}
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            onChange={(event) =>
              update(
                "pincode",
                event.target.value.replace(/\D/g, "").slice(0, 6),
              )
            }
            className={cn(
              inputClassName,
              "max-w-48 tabular-nums sm:max-w-none",
            )}
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button
          type="submit"
          aria-disabled={pending || undefined}
          className="w-full sm:w-auto"
        >
          {pending ? "Saving…" : "Save details"}
        </Button>
        <p
          role="status"
          className={cn(
            "text-small",
            status.kind === "error" && "font-semibold text-(--accent-text)",
          )}
        >
          {status.kind === "saved" &&
            "Saved. We will fill these in at checkout."}
          {status.kind === "error" && status.message}
        </p>
      </div>
    </form>
  );
}
