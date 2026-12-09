import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { NewEnquiry, SaveEnquiryResult } from "../types";

/** Postgres unique_violation: the only error we can act on (a new ref). */
const UNIQUE_VIOLATION = "23505";

/** A row of public.enquiries (supabase/migrations), as inserted. */
export type EnquiryRow = {
  ref: string;
  provider: string;
  occasion: string;
  event_date: string | null;
  pieces: string;
  budget: string;
  packaging: string;
  extras: string[];
  theme: string;
  customer_name: string;
  town: string;
  pincode: string;
  note: string;
  user_id: string | null;
};

/** Domain enquiry → the table's snake_case columns. */
export function toEnquiryRow(enquiry: NewEnquiry): EnquiryRow {
  return {
    ref: enquiry.ref,
    provider: enquiry.provider,
    occasion: enquiry.occasion,
    event_date: enquiry.eventDate,
    pieces: enquiry.pieces,
    budget: enquiry.budget,
    packaging: enquiry.packaging,
    extras: enquiry.extras,
    theme: enquiry.theme,
    customer_name: enquiry.customerName,
    town: enquiry.town,
    pincode: enquiry.pincode,
    note: enquiry.note,
    user_id: enquiry.userId,
  };
}

const insertedRow = z.object({ id: z.uuid() });

/**
 * Save an enquiry. Never throws: a failure is logged without customer
 * details and reported as "failed".
 */
export async function saveEnquiryWith(
  client: Pick<SupabaseClient, "from">,
  enquiry: NewEnquiry,
): Promise<SaveEnquiryResult> {
  try {
    const { data, error } = await client
      .from("enquiries")
      .insert(toEnquiryRow(enquiry))
      .select("id")
      .single();
    if (error) {
      if (error.code === UNIQUE_VIOLATION) return { status: "duplicateRef" };
      // Code and message only: details can echo row values (names, pincodes).
      console.error("[db] enquiry insert failed", error.code, error.message);
      return { status: "failed" };
    }
    const row = insertedRow.safeParse(data);
    if (!row.success) {
      console.error("[db] enquiry insert returned no id");
      return { status: "failed" };
    }
    return { status: "saved", id: row.data.id };
  } catch (error) {
    console.error("[db] enquiry insert threw", error);
    return { status: "failed" };
  }
}
