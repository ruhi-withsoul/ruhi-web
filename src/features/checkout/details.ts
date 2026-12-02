import { z } from "zod";
import { addDays, formatShortDate, isIsoDate } from "@/lib/dates";

/*
 * The checkout form's fields and rules, shared by the form (instant
 * feedback) and prepareOrder (the rules that count). Messages follow the
 * voice rules: plain, warm, no blame.
 */

export const CITIES = ["Kochi", "Thrissur", "Elsewhere in Kerala"] as const;
export type City = (typeof CITIES)[number];
export const OTHER_CITY: City = "Elsewhere in Kerala";

export const NAME_MAX = 80;
export const OTHER_CITY_MAX = 60;
export const NOTE_MAX = 300;
/** How far ahead an order can be placed. */
export const MAX_DAYS_AHEAD = 365;

/** Kerala pincodes start 67, 68 or 69. */
const KERALA_PINCODE = /^6[7-9]\d{4}$/;
const PINCODE = /^\d{6}$/;

export const MESSAGES = {
  name: "Please tell us your name.",
  city: "Please choose where we should deliver.",
  otherCity: "Please tell us the town or city.",
  pincode: "Please enter a 6-digit pincode.",
  neededBy: "Please choose a date.",
  note: `Please keep the note to ${NOTE_MAX} characters.`,
  tooLate: "Please choose a date within the next year.",
  tooSoon: (earliest: string) =>
    `The earliest we can have it ready is ${formatShortDate(earliest)}.`,
} as const;

export const detailsSchema = z
  .object({
    name: z.string().trim().min(1, MESSAGES.name).max(NAME_MAX, MESSAGES.name),
    city: z.enum(CITIES, { error: MESSAGES.city }),
    otherCity: z
      .string()
      .trim()
      .max(OTHER_CITY_MAX, MESSAGES.otherCity)
      .default(""),
    pincode: z.string().trim().regex(PINCODE, MESSAGES.pincode),
    neededBy: z.string().refine(isIsoDate, MESSAGES.neededBy),
    note: z.string().trim().max(NOTE_MAX, MESSAGES.note).default(""),
  })
  .superRefine((details, ctx) => {
    if (details.city === OTHER_CITY && details.otherCity === "") {
      ctx.addIssue({
        code: "custom",
        path: ["otherCity"],
        message: MESSAGES.otherCity,
      });
    }
  })
  // Only Elsewhere needs a town; drop a leftover one so it can't leak out.
  .transform((details) =>
    details.city === OTHER_CITY ? details : { ...details, otherCity: "" },
  );

/** Validated checkout details. */
export type OrderDetails = z.output<typeof detailsSchema>;
/** What the form holds while someone types: no city chosen yet is "". */
export type DetailsDraft = {
  [K in keyof OrderDetails]: K extends "city" ? City | "" : string;
};
export type DetailsField = keyof DetailsDraft;
export type FieldErrors = Partial<Record<DetailsField, string>>;

export const EMPTY_DETAILS: DetailsDraft = {
  name: "",
  city: "",
  otherCity: "",
  pincode: "",
  neededBy: "",
  note: "",
};

/** Where the order goes, as one phrase: "Kochi" or the town they typed. */
export function deliveryPlace(details: OrderDetails): string {
  return details.city === OTHER_CITY ? details.otherCity : details.city;
}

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

export type DetailsCheck =
  { ok: true; details: OrderDetails } | { ok: false; errors: FieldErrors };

/** Validate the form against the schema and the date rules, together. */
export function checkDetails(
  input: unknown,
  { earliestDate, today }: { earliestDate: string; today: string },
): DetailsCheck {
  const parsed = detailsSchema.safeParse(input);
  const errors: FieldErrors = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in errors)) {
        errors[field as DetailsField] = issue.message;
      }
    }
  }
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
