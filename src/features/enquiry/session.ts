import { z } from "zod";
import {
  BUDGETS,
  EXTRAS,
  OCCASIONS,
  PACKAGING,
  PIECES,
  valuesOf,
} from "@/lib/enquiry-options";
import { readStored, removeStored, writeStored } from "@/lib/utils/storage";
import {
  EMPTY_ENQUIRY,
  LAST_STEP,
  type EnquiryForm,
  type StepIndex,
} from "./details";

/*
 * Enquiry state that lives for the browser session only: the form and the
 * step it is on (so a reload or a look at the shop keeps them), and the
 * enquiry just sent (for /enquire/sent).
 */

const FORM_KEY = "ruhi-enquiry-form";
const LAST_KEY = "ruhi-last-enquiry";

export type StoredEnquiry = { form: EnquiryForm; step: StepIndex };

export type LastEnquiry = {
  ref: string;
  /** The wa.me link, to open again. */
  url: string;
  /** Open WhatsApp as soon as /enquire/sent loads (phones: same tab). */
  openOnArrival: boolean;
};

// Each field falls back on its own, so one bad value keeps the rest.
const choice = <T extends string>(values: [T, ...T[]]) =>
  z.enum(values).or(z.literal("")).catch("");
const text = z.string().catch("");

const formSchema: z.ZodType<EnquiryForm> = z.object({
  occasion: choice(valuesOf(OCCASIONS)),
  eventDate: text,
  dateNotFixed: z.boolean().catch(false),
  pieces: choice(valuesOf(PIECES)),
  budget: choice(valuesOf(BUDGETS)),
  packaging: choice(valuesOf(PACKAGING)),
  extras: z.array(z.enum(valuesOf(EXTRAS))).catch([]),
  theme: text,
  name: text,
  town: text,
  pincode: text,
  note: text,
});

const storedSchema: z.ZodType<StoredEnquiry> = z.object({
  form: formSchema,
  step: z
    .number()
    .int()
    .min(0)
    .max(LAST_STEP)
    .transform((step) => step as StepIndex)
    .catch(0),
});

const lastSchema: z.ZodType<LastEnquiry> = z.object({
  ref: z.string(),
  url: z.string().startsWith("https://wa.me/"),
  openOnArrival: z.boolean().catch(false),
});

export const loadEnquiry = (): StoredEnquiry =>
  readStored("session", FORM_KEY, storedSchema, {
    form: EMPTY_ENQUIRY,
    step: 0,
  });

export const saveEnquiryForm = (stored: StoredEnquiry) =>
  writeStored("session", FORM_KEY, stored);

export const clearEnquiryForm = () => removeStored("session", FORM_KEY);

export const loadLastEnquiry = (): LastEnquiry | null =>
  readStored("session", LAST_KEY, lastSchema, null);

export const saveLastEnquiry = (enquiry: LastEnquiry) =>
  writeStored("session", LAST_KEY, enquiry);
