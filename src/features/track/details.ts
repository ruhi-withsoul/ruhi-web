import { z } from "zod";
import { MESSAGES as CHECKOUT_MESSAGES } from "@/features/checkout/details";
import { normaliseRef } from "@/features/checkout/ref";
import { normalisePhone } from "@/lib/phone";
import { readAs } from "@/lib/utils/read-as";

/*
 * The /track form: an order's ref and the phone given at checkout, both
 * read however they were typed. Shared by the form (instant feedback) and
 * the server action (the check that counts).
 */

export const TRACK_MESSAGES = {
  ref: "Please enter your order reference, like RUHI-7K3M.",
  phone: CHECKOUT_MESSAGES.phone,
} as const;

export type TrackDraft = { ref: string; phone: string };
export type TrackField = keyof TrackDraft;
export type TrackErrors = Partial<Record<TrackField, string>>;

const trackSchema = z.object({
  ref: readAs(normaliseRef, TRACK_MESSAGES.ref),
  phone: readAs(normalisePhone, TRACK_MESSAGES.phone),
});

/** Ref and phone in stored form: "RUHI-7K3M", "919812345678". */
export type TrackQuery = z.output<typeof trackSchema>;

/** Read the form: both fields in stored form, or a message per field. */
export function checkTrack(
  input: unknown,
): { ok: true; query: TrackQuery } | { ok: false; errors: TrackErrors } {
  const parsed = trackSchema.safeParse(input);
  if (parsed.success) return { ok: true, query: parsed.data };
  const errors: TrackErrors = {};
  for (const field of ["ref", "phone"] as const) {
    // A field missing or of the wrong type gets its own message too.
    if (parsed.error.issues.some((issue) => issue.path[0] === field)) {
      errors[field] = TRACK_MESSAGES[field];
    }
  }
  return {
    ok: false,
    errors: Object.keys(errors).length ? errors : TRACK_MESSAGES,
  };
}
