import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  BUDGETS,
  EXTRAS,
  OCCASIONS,
  PACKAGING,
  PIECES,
  valuesOf,
} from "@/lib/enquiry-options";
import {
  ENQUIRY_STATUSES,
  type EnquiryCounts,
  type EnquiryDetail,
  type EnquiryFilter,
  type EnquirySearch,
  type EnquiryStatus,
  type EnquirySummary,
  type StatusChangeResult,
} from "../types";
import { teamNamesWith, textSearchFilter, toHistory } from "./admin";

/*
 * The enquiries desk, as the signed-in person. Row level security
 * (supabase/migrations/*_enquiries.sql) lets only the team read them, so
 * anyone else who got this far sees nothing.
 */

/** How many enquiries one list shows. */
export const ENQUIRY_LIST_LIMIT = 100;

const OPEN: EnquiryStatus[] = ["new", "replied"];

const SUMMARY_COLUMNS =
  "ref, status, customer_name, town, created_at, occasion, event_date, pieces, budget";

const summaryRow = z.object({
  ref: z.string(),
  status: z.enum(ENQUIRY_STATUSES),
  customer_name: z.string(),
  town: z.string(),
  created_at: z.string(),
  occasion: z.enum(valuesOf(OCCASIONS)),
  event_date: z.string().nullable(),
  pieces: z.enum(valuesOf(PIECES)),
  budget: z.enum(valuesOf(BUDGETS)),
});

/** A list row as a domain summary. */
export function toEnquirySummary(
  row: z.infer<typeof summaryRow>,
): EnquirySummary {
  return {
    ref: row.ref,
    status: row.status,
    customerName: row.customer_name,
    town: row.town,
    placedAt: row.created_at,
    occasion: row.occasion,
    eventDate: row.event_date,
    pieces: row.pieces,
    budget: row.budget,
  };
}

const count = z.number().int().nonnegative();
const countsRow = z.object({
  new: count,
  replied: count,
  booked: count,
  closed: count,
});

/** How many have each status; null if unreadable (logged). */
export async function enquiryCountsWith(
  client: Pick<SupabaseClient, "rpc">,
): Promise<EnquiryCounts | null> {
  const { data, error } = await client.rpc("enquiry_counts");
  if (error) {
    console.error("[db] enquiry_counts failed", error.code, error.message);
    return null;
  }
  const parsed = countsRow.safeParse(data);
  if (!parsed.success) {
    console.error("[db] enquiry_counts returned an unexpected shape");
    return null;
  }
  return parsed.data;
}

/**
 * Enquiries for one tab and an optional search. Open tabs put the soonest
 * event first (dates not fixed last), the rest the newest first. `more`
 * is true when there were more than the limit. Null if unreadable.
 */
export async function listEnquiriesWith(
  client: Pick<SupabaseClient, "from">,
  filter: EnquiryFilter,
  search: EnquirySearch | null,
): Promise<{ enquiries: EnquirySummary[]; more: boolean } | null> {
  let query = client.from("enquiries").select(SUMMARY_COLUMNS);

  if (filter === "open") query = query.in("status", OPEN);
  else if (filter !== "all") query = query.eq("status", filter);

  if (search && "ref" in search) query = query.eq("ref", search.ref);
  else if (search) {
    const or = textSearchFilter(search.text);
    if (or) query = query.or(or);
  }

  const soonestFirst =
    filter === "open" || filter === "new" || filter === "replied";
  query = soonestFirst
    ? query
        .order("event_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true })
    : query.order("created_at", { ascending: false });

  // One extra row says whether there are more.
  const { data, error } = await query.limit(ENQUIRY_LIST_LIMIT + 1);
  if (error) {
    console.error("[db] enquiry list failed", error.code, error.message);
    return null;
  }
  const enquiries = (data ?? []).flatMap((row) => {
    const parsed = summaryRow.safeParse(row);
    return parsed.success ? [toEnquirySummary(parsed.data)] : [];
  });
  return {
    enquiries: enquiries.slice(0, ENQUIRY_LIST_LIMIT),
    more: enquiries.length > ENQUIRY_LIST_LIMIT,
  };
}

const detailRow = summaryRow.extend({
  pincode: z.string(),
  packaging: z.enum(valuesOf(PACKAGING)),
  extras: z.array(z.enum(valuesOf(EXTRAS))),
  theme: z.string(),
  note: z.string(),
  provider: z.string(),
  user_id: z.string().nullable(),
  enquiry_events: z.array(
    z.object({
      id: z.number().int(),
      kind: z.enum(["status", "note"]),
      status: z.enum(ENQUIRY_STATUSES).nullable(),
      body: z.string().nullable(),
      actor_id: z.string().nullable(),
      created_at: z.string(),
    }),
  ),
});

/** A detail row as a domain enquiry, history oldest first. */
export function toEnquiryDetail(
  row: z.infer<typeof detailRow>,
  teamNames: ReadonlyMap<string, string>,
): EnquiryDetail {
  return {
    ...toEnquirySummary(row),
    pincode: row.pincode,
    packaging: row.packaging,
    extras: row.extras,
    theme: row.theme,
    note: row.note,
    provider: row.provider,
    hasAccount: row.user_id !== null,
    history: toHistory(row.enquiry_events, teamNames),
  };
}

/**
 * One enquiry by ref, with its history. Null when there is none (or row
 * level security hides it); "failed" if unreadable.
 */
export async function enquiryDetailWith(
  client: Pick<SupabaseClient, "from">,
  ref: string,
): Promise<EnquiryDetail | null | "failed"> {
  const [enquiry, names] = await Promise.all([
    client
      .from("enquiries")
      .select(
        `${SUMMARY_COLUMNS}, pincode, packaging, extras, theme, note, provider, user_id, enquiry_events (id, kind, status, body, actor_id, created_at)`,
      )
      .eq("ref", ref)
      .maybeSingle(),
    teamNamesWith(client),
  ]);
  if (enquiry.error) {
    console.error(
      "[db] enquiry read failed",
      enquiry.error.code,
      enquiry.error.message,
    );
    return "failed";
  }
  if (!enquiry.data) return null;
  const parsed = detailRow.safeParse(enquiry.data);
  if (!parsed.success) {
    console.error("[db] enquiry row had an unexpected shape");
    return "failed";
  }
  return toEnquiryDetail(parsed.data, names);
}

/** Move an enquiry from `from` to `to`, only if it is still `from`. */
export async function setEnquiryStatusWith(
  client: Pick<SupabaseClient, "from">,
  ref: string,
  from: EnquiryStatus,
  to: EnquiryStatus,
): Promise<StatusChangeResult> {
  const { data, error } = await client
    .from("enquiries")
    .update({ status: to })
    .eq("ref", ref)
    .eq("status", from)
    .select("ref");
  if (error) {
    console.error(
      "[db] enquiry status change failed",
      error.code,
      error.message,
    );
    return { status: "failed" };
  }
  return (data ?? []).length > 0 ? { status: "changed" } : { status: "stale" };
}

/** Add a private note to an enquiry. False if it failed (logged). */
export async function addEnquiryNoteWith(
  client: Pick<SupabaseClient, "from">,
  ref: string,
  body: string,
): Promise<boolean> {
  const enquiry = await client
    .from("enquiries")
    .select("id")
    .eq("ref", ref)
    .maybeSingle();
  const id = z.object({ id: z.string() }).safeParse(enquiry.data);
  if (enquiry.error || !id.success) {
    console.error("[db] note: enquiry not found", enquiry.error?.code);
    return false;
  }
  const { error } = await client
    .from("enquiry_events")
    .insert({ enquiry_id: id.data.id, kind: "note", body });
  if (error) {
    console.error("[db] enquiry note failed", error.code, error.message);
    return false;
  }
  return true;
}
