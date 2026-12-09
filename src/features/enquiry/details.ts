import { z } from "zod";
import {
  MESSAGES as CHECKOUT_MESSAGES,
  NAME_MAX,
  TOWN_MAX,
} from "@/features/checkout/details";
import { addDays, isIsoDate } from "@/lib/dates";
import {
  BUDGETS,
  EXTRAS,
  OCCASIONS,
  PACKAGING,
  PIECES,
  valuesOf,
  type Budget,
  type Extra,
  type Occasion,
  type Packaging,
  type Pieces,
} from "@/lib/enquiry-options";

/*
 * The enquiry form's fields, steps and rules, shared by the form (instant
 * feedback) and sendEnquiry (the rules that count). Name, town and pincode
 * follow checkout's rules, so saved details fit both.
 */

export const THEME_MAX = 60;
export const NOTE_MAX = 500;
/** Weddings are planned far ahead; two years covers most. */
export const MAX_DAYS_AHEAD = 730;
/** Closer than this, a large order is a squeeze: say so, gently. */
export const SOON_DAYS = 21;

const PINCODE = /^\d{6}$/;

export const MESSAGES = {
  occasion: "Please choose the occasion.",
  eventDate: "Please choose the date, or tick that it isn't fixed yet.",
  tooSoon: "Please choose a date from tomorrow on.",
  tooLate: "Please choose a date within the next two years.",
  pieces: "Please choose roughly how many.",
  budget: "Please choose a budget, or “Not sure yet”.",
  packaging: "Please choose pouches, boxes, or let us help.",
  theme: `Please keep this to ${THEME_MAX} characters.`,
  name: CHECKOUT_MESSAGES.name,
  town: CHECKOUT_MESSAGES.town,
  pincode: CHECKOUT_MESSAGES.pincode,
  note: `Please keep the note to ${NOTE_MAX} characters.`,
} as const;

/** What the form holds while someone fills it in. */
export type EnquiryForm = {
  occasion: Occasion | "";
  /** YYYY-MM-DD, or "" when none is chosen. */
  eventDate: string;
  dateNotFixed: boolean;
  pieces: Pieces | "";
  budget: Budget | "";
  packaging: Packaging | "";
  extras: Extra[];
  theme: string;
  name: string;
  town: string;
  pincode: string;
  note: string;
};

export type EnquiryField = keyof EnquiryForm;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const EMPTY_ENQUIRY: EnquiryForm = {
  occasion: "",
  eventDate: "",
  dateNotFixed: false,
  pieces: "",
  budget: "",
  packaging: "",
  extras: [],
  theme: "",
  name: "",
  town: "",
  pincode: "",
  note: "",
};

/** The form's steps, in order, and the fields each one asks for. */
export const STEPS = [
  {
    id: "occasion",
    title: "The occasion",
    short: "Occasion",
    fields: ["occasion", "eventDate", "dateNotFixed"],
  },
  {
    id: "size",
    title: "How many, and the budget",
    short: "Size",
    fields: ["pieces", "budget"],
  },
  {
    id: "style",
    title: "How they are wrapped",
    short: "Style",
    fields: ["packaging", "extras", "theme"],
  },
  {
    id: "you",
    title: "About you",
    short: "You",
    fields: ["name", "town", "pincode", "note"],
  },
] as const satisfies readonly {
  id: string;
  title: string;
  short: string;
  fields: readonly EnquiryField[];
}[];

export type StepIndex = 0 | 1 | 2 | 3;
export const LAST_STEP: StepIndex = 3;

/** Fields in page order, for moving focus to the first problem. */
export const FIELD_ORDER: EnquiryField[] = STEPS.flatMap((step) => [
  ...step.fields,
]);

const enquirySchema = z.object({
  occasion: z.enum(valuesOf(OCCASIONS), MESSAGES.occasion),
  eventDate: z.string(),
  dateNotFixed: z.boolean(),
  pieces: z.enum(valuesOf(PIECES), MESSAGES.pieces),
  budget: z.enum(valuesOf(BUDGETS), MESSAGES.budget),
  packaging: z.enum(valuesOf(PACKAGING), MESSAGES.packaging),
  // Each at most once, in the order the form lists them.
  extras: z
    .array(z.enum(valuesOf(EXTRAS)))
    .max(EXTRAS.length)
    .transform((chosen) =>
      EXTRAS.map((extra) => extra.value).filter((v) => chosen.includes(v)),
    ),
  theme: z.string().trim().max(THEME_MAX, MESSAGES.theme),
  name: z.string().trim().min(1, MESSAGES.name).max(NAME_MAX, MESSAGES.name),
  town: z.string().trim().min(1, MESSAGES.town).max(TOWN_MAX, MESSAGES.town),
  pincode: z.string().trim().regex(PINCODE, MESSAGES.pincode),
  note: z.string().trim().max(NOTE_MAX, MESSAGES.note),
});

/** A checked enquiry, ready to save and send. */
export type Enquiry = Omit<
  z.output<typeof enquirySchema>,
  "eventDate" | "dateNotFixed"
> & {
  /** YYYY-MM-DD, or null while the date isn't fixed. */
  eventDate: string | null;
};

/** Why the event date can't work, or null. Dates are YYYY-MM-DD. */
export function eventDateProblem(
  eventDate: string,
  dateNotFixed: boolean,
  today: string,
): string | null {
  if (dateNotFixed) return null;
  if (!isIsoDate(eventDate)) return MESSAGES.eventDate;
  if (eventDate <= today) return MESSAGES.tooSoon;
  if (eventDate > addDays(today, MAX_DAYS_AHEAD)) return MESSAGES.tooLate;
  return null;
}

/** True when the day is close enough that a large order is a squeeze. */
export function isSoon(eventDate: string, today: string): boolean {
  return (
    isIsoDate(eventDate) &&
    eventDate > today &&
    eventDate < addDays(today, SOON_DAYS)
  );
}

type EnquiryCheck =
  { ok: true; enquiry: Enquiry } | { ok: false; errors: EnquiryErrors };

/** Validate the whole form: every step, and the date against today. */
export function checkEnquiry(input: unknown, today: string): EnquiryCheck {
  const parsed = enquirySchema.safeParse(input);
  const errors: EnquiryErrors = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in errors)) {
        errors[field as EnquiryField] = issue.message;
      }
    }
  }
  const raw = (typeof input === "object" && input) || {};
  const dateNotFixed = "dateNotFixed" in raw && raw.dateNotFixed === true;
  const eventDate =
    "eventDate" in raw && typeof raw.eventDate === "string"
      ? raw.eventDate
      : "";
  const dateProblem = eventDateProblem(eventDate, dateNotFixed, today);
  if (dateProblem && !errors.eventDate) errors.eventDate = dateProblem;

  if (!parsed.success || Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  const { dateNotFixed: _notFixed, ...rest } = parsed.data;
  return {
    ok: true,
    enquiry: { ...rest, eventDate: dateNotFixed ? null : eventDate },
  };
}

/** Only the errors for one step's fields. */
export function errorsForStep(
  errors: EnquiryErrors,
  step: StepIndex,
): EnquiryErrors {
  const fields: readonly EnquiryField[] = STEPS[step].fields;
  return Object.fromEntries(
    Object.entries(errors).filter(([field]) =>
      fields.includes(field as EnquiryField),
    ),
  );
}

/** The first step with a problem, or null. */
export function firstStepWithErrors(errors: EnquiryErrors): StepIndex | null {
  const index = STEPS.findIndex(
    (_, i) => Object.keys(errorsForStep(errors, i as StepIndex)).length > 0,
  );
  return index === -1 ? null : (index as StepIndex);
}
