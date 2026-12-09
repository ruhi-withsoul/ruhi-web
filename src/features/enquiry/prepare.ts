import type { Account, NewEnquiry, SaveEnquiryResult } from "@/lib/db";
import { todayInKolkata } from "@/lib/dates";
import { createEnquiryRef } from "@/features/checkout/ref";
import { checkEnquiry, type EnquiryErrors } from "./details";
import type { EnquiryDraft } from "./types";

/*
 * The logic behind sendEnquiry (server.ts), with the clock, the ref and the
 * database passed in, so it is tested without them.
 */

export type EnquiryDeps = {
  now?: () => Date;
  createRef?: () => string;
  /** Saves the enquiry before WhatsApp opens. Omitted: not saved. */
  saveEnquiry?: (enquiry: NewEnquiry) => Promise<SaveEnquiryResult>;
  /** Recorded with the enquiry: which handoff will take it. */
  providerId?: string;
  /** The signed-in customer (verified), or null for a guest. */
  getAccount?: () => Promise<Account | null>;
};

/** New refs to try when one is taken (1 in ~1M each), before giving up. */
const REF_ATTEMPTS = 3;

export const CHECK_MESSAGE = "Please check the details we have marked.";
export const FAILED_MESSAGE =
  "We could not send your enquiry just now. Please try again in a moment.";

export type SendEnquiryResult =
  | { ok: true; draft: EnquiryDraft }
  | { ok: false; message: string; errors?: EnquiryErrors };

/**
 * Check the enquiry again, as if for the first time, give it a ref and save
 * it. Saving is for us: if it fails the enquiry still goes ahead (it
 * reaches us in WhatsApp).
 */
export async function prepareEnquiry(
  input: unknown,
  deps: EnquiryDeps = {},
): Promise<SendEnquiryResult> {
  const { now = () => new Date(), createRef = createEnquiryRef } = deps;
  const check = checkEnquiry(input, todayInKolkata(now()));
  if (!check.ok) {
    return { ok: false, message: CHECK_MESSAGE, errors: check.errors };
  }
  const draft: EnquiryDraft = { ref: createRef(), enquiry: check.enquiry };
  const account = await readAccount(deps);
  return { ok: true, draft: await record(draft, deps, createRef, account) };
}

/** Who is asking; a guest if that can't be read. */
async function readAccount({ getAccount }: EnquiryDeps) {
  try {
    return (await getAccount?.()) ?? null;
  } catch (error) {
    console.error("[enquiry] reading the account failed", error);
    return null;
  }
}

/** The draft as a row for the database. `userId` null for a guest. */
export function toNewEnquiry(
  { ref, enquiry }: EnquiryDraft,
  provider: string,
  userId: string | null,
): NewEnquiry {
  return {
    ref,
    provider,
    occasion: enquiry.occasion,
    eventDate: enquiry.eventDate,
    pieces: enquiry.pieces,
    budget: enquiry.budget,
    packaging: enquiry.packaging,
    extras: enquiry.extras,
    theme: enquiry.theme,
    customerName: enquiry.name,
    town: enquiry.town,
    pincode: enquiry.pincode,
    note: enquiry.note,
    userId,
  };
}

/** Save, with a new ref while the one we made is taken. */
async function record(
  draft: EnquiryDraft,
  { saveEnquiry, providerId = "unknown" }: EnquiryDeps,
  createRef: () => string,
  account: Account | null,
): Promise<EnquiryDraft> {
  if (!saveEnquiry) return draft;
  let current = draft;
  for (let attempt = 1; attempt <= REF_ATTEMPTS; attempt++) {
    const result = await saveEnquiry(
      toNewEnquiry(current, providerId, account?.id ?? null),
    );
    if (result.status !== "duplicateRef") return current;
    current = { ...current, ref: createRef() };
  }
  console.error("[enquiry] no free ref; enquiry not saved");
  return current;
}
