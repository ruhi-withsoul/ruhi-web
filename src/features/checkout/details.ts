import { z } from "zod";
import { addDays, formatShortDate, isIsoDate } from "@/lib/dates";
import { formatPhone, normalisePhone } from "@/lib/phone";
import { readAs } from "@/lib/utils/read-as";

/*
 * The checkout form's fields and rules, shared by the form (instant
 * feedback) and prepareOrder (the rules that count). Messages follow the
 * voice rules: plain, warm, no blame.
 */

export const NAME_MAX = 80;
export const TOWN_MAX = 60;
/** Room for "+91 98123 45678" or a number from abroad with spaces. */
export const PHONE_MAX = 20;
export const NOTE_MAX = 300;
/** How far ahead an order can be placed. */
export const MAX_DAYS_AHEAD = 365;

/** Kerala pincodes start 67, 68 or 69. */
const KERALA_PINCODE = /^6[7-9]\d{4}$/;
const PINCODE = /^\d{6}$/;

export const MESSAGES = {
  name: "Please tell us your name.",
  phone:
    "Please enter a mobile number, like 98123 45678. From outside India, start with + and the country code.",
  town: "Please tell us the town or city.",
  pincode: "Please enter a 6-digit pincode.",
  neededBy: "Please choose a date.",
  note: `Please keep the note to ${NOTE_MAX} characters.`,
  tooLate: "Please choose a date within the next year.",
  tooSoon: (earliest: string) =>
    `The earliest we can have it ready is ${formatShortDate(earliest)}.`,
} as const;

const detailsSchema = z.object({
  name: z.string().trim().min(1, MESSAGES.name).max(NAME_MAX, MESSAGES.name),
  // As typed in the form; stored as digits with the country code.
  phone: readAs(normalisePhone, MESSAGES.phone),
  // Anywhere in Kerala: the town as they write it, checked by the pincode.
  town: z.string().trim().min(1, MESSAGES.town).max(TOWN_MAX, MESSAGES.town),
  pincode: z.string().trim().regex(PINCODE, MESSAGES.pincode),
  neededBy: z.string().refine(isIsoDate, MESSAGES.neededBy),
  note: z.string().trim().max(NOTE_MAX, MESSAGES.note).default(""),
});

/** Validated checkout details. */
export type OrderDetails = z.output<typeof detailsSchema>;
/** What the form holds while someone types: the phone as typed. */
export type DetailsDraft = Record<keyof OrderDetails, string>;
export type DetailsField = keyof DetailsDraft;
export type FieldErrors = Partial<Record<DetailsField, string>>;

export const EMPTY_DETAILS: DetailsDraft = {
  name: "",
  phone: "",
  town: "",
  pincode: "",
  neededBy: "",
  note: "",
};

/**
 * A pincode outside Kerala, worth a gentle word. False while the pincode is
 * incomplete: no warning before they finish typing.
 */
export function isOutsideKerala(pincode: string): boolean {
  const digits = pincode.trim();
  return PINCODE.test(digits) && !KERALA_PINCODE.test(digits);
}

/** Why `neededBy` can't work, or null. Both dates are YYYY-MM-DD. */
export function dateProblem(
  neededBy: string,
  earliestDate: string,
  today: string,
): string | null {
  if (!isIsoDate(neededBy)) return MESSAGES.neededBy;
  if (neededBy < earliestDate) return MESSAGES.tooSoon(earliestDate);
  if (neededBy > addDays(today, MAX_DAYS_AHEAD)) return MESSAGES.tooLate;
  return null;
}

/** The first message for each field. */
function errorsFrom(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !(field in errors)) {
      errors[field as DetailsField] = issue.message;
    }
  }
  return errors;
}

type DetailsCheck =
  { ok: true; details: OrderDetails } | { ok: false; errors: FieldErrors };

/** Validate the form against the schema and the date rules, together. */
export function checkDetails(
  input: unknown,
  { earliestDate, today }: { earliestDate: string; today: string },
): DetailsCheck {
  const parsed = detailsSchema.safeParse(input);
  const errors: FieldErrors = parsed.success ? {} : errorsFrom(parsed.error);
  const neededBy =
    typeof input === "object" && input !== null && "neededBy" in input
      ? String(input.neededBy)
      : "";
  if (!errors.neededBy) {
    const problem = dateProblem(neededBy, earliestDate, today);
    if (problem) errors.neededBy = problem;
  }
  if (!parsed.success || Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, details: parsed.data };
}

// ---------------------------------------------------------------------------
// Saved details (accounts): the part of the form worth remembering.

const profileSchema = detailsSchema.pick({
  name: true,
  phone: true,
  town: true,
  pincode: true,
});

/** Name, phone, town and pincode: what an account remembers for next time. */
export type SavedDetails = z.output<typeof profileSchema>;

type ProfileCheck =
  { ok: true; details: SavedDetails } | { ok: false; errors: FieldErrors };

/** Validate saved details with the checkout form's own rules. */
export function checkSavedDetails(input: unknown): ProfileCheck {
  const parsed = profileSchema.safeParse(input);
  return parsed.success
    ? { ok: true, details: parsed.data }
    : { ok: false, errors: errorsFrom(parsed.error) };
}

/** Saved details as the form shows them: the phone grouped to read. */
export function savedForForm<T extends Partial<SavedDetails>>(saved: T): T {
  return saved.phone ? { ...saved, phone: formatPhone(saved.phone) } : saved;
}

/**
 * The form with saved details in the fields that are still empty. What
 * the customer has typed always wins.
 */
export function fillEmpty(
  draft: DetailsDraft,
  saved: Partial<SavedDetails>,
): DetailsDraft {
  const next = { ...draft };
  const shown = savedForForm(saved);
  for (const field of ["name", "phone", "town", "pincode"] as const) {
    const value = shown[field];
    if (value && !next[field].trim()) next[field] = value;
  }
  return next;
}
