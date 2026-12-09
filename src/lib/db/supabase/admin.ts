import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  OPEN_ORDER_STATUSES,
  ORDER_STATUSES,
  isOpenOrder,
} from "@/lib/order-status";
import {
  ADMIN_ROLES,
  type Admin,
  type DeskEvent,
  type OrderDetail,
  type OrderEvent,
  type OrderFilter,
  type OrderOverview,
  type OrderSearch,
  type OrderStatus,
  type OrderSummary,
  type StatusChangeResult,
} from "../types";
import { fillingsColumn, toOrderFillings } from "./order-fillings";

/*
 * The orders desk, as the signed-in person. Every query goes through the
 * session client: row level security (supabase/migrations/*_admin.sql)
 * lets the team see every order and anyone else only their own, so a
 * non-admin who got this far would see nothing that isn't theirs.
 */

/** How many orders one list shows. */
export const ORDER_LIST_LIMIT = 100;

/** The team member signed in as `accountId`, or null if not on the team. */
export async function adminWith(
  client: Pick<SupabaseClient, "from">,
  accountId: string,
): Promise<Admin | null> {
  const { data, error } = await client
    .from("admins")
    .select("user_id, name, role")
    .eq("user_id", accountId)
    .maybeSingle();
  if (error) {
    console.error("[db] admin read failed", error.code, error.message);
    return null;
  }
  const parsed = z
    .object({
      user_id: z.string(),
      name: z.string(),
      role: z.enum(ADMIN_ROLES),
    })
    .safeParse(data);
  return parsed.success
    ? {
        id: parsed.data.user_id,
        name: parsed.data.name,
        role: parsed.data.role,
      }
    : null;
}

const count = z.number().int().nonnegative();
const overviewRow = z.object({
  new: count,
  confirmed: count,
  // Older databases (before the ready and dispatched steps) send none.
  ready: count.default(0),
  dispatched: count.default(0),
  delivered: count,
  cancelled: count,
  overdue: count,
  due_soon: count,
  open_value_paise: count,
  delivered_this_month: count,
});

/** The overview strip and tab counts; null if unreadable (logged). */
export async function overviewWith(
  client: Pick<SupabaseClient, "rpc">,
  today: string,
  soonDays: number,
): Promise<OrderOverview | null> {
  const { data, error } = await client.rpc("order_overview", {
    p_today: today,
    p_soon_days: soonDays,
  });
  if (error) {
    console.error("[db] order_overview failed", error.code, error.message);
    return null;
  }
  const parsed = overviewRow.safeParse(data);
  if (!parsed.success) {
    console.error("[db] order_overview returned an unexpected shape");
    return null;
  }
  const row = parsed.data;
  return {
    counts: {
      new: row.new,
      confirmed: row.confirmed,
      ready: row.ready,
      dispatched: row.dispatched,
      delivered: row.delivered,
      cancelled: row.cancelled,
    },
    overdue: row.overdue,
    dueSoon: row.due_soon,
    openValue: row.open_value_paise,
    deliveredThisMonth: row.delivered_this_month,
  };
}

const SUMMARY_COLUMNS =
  "ref, status, customer_name, town, created_at, needed_by, subtotal_paise, has_price_on_request, order_items (qty)";

const summaryRow = z.object({
  ref: z.string(),
  status: z.enum(ORDER_STATUSES),
  customer_name: z.string(),
  town: z.string(),
  created_at: z.string(),
  needed_by: z.string(),
  subtotal_paise: z.number().int(),
  has_price_on_request: z.boolean(),
  order_items: z.array(z.object({ qty: z.number().int() })),
});

/** A list row as a domain summary. */
export function toOrderSummary(row: z.infer<typeof summaryRow>): OrderSummary {
  return {
    ref: row.ref,
    status: row.status,
    customerName: row.customer_name,
    town: row.town,
    placedAt: row.created_at,
    neededBy: row.needed_by,
    subtotal: row.subtotal_paise,
    hasPriceOnRequest: row.has_price_on_request,
    itemCount: row.order_items.reduce((sum, item) => sum + item.qty, 0),
  };
}

/**
 * Words as a PostgREST `or` filter value. PostgREST reads , . ( ) " \ and
 * * as syntax, so only letters (with their accents and vowel signs), digits, spaces
 * and hyphens get through,
 * and the value is quoted (spaces are fine inside quotes). Empty if
 * nothing is left.
 */
export function textSearchFilter(text: string): string {
  const safe = text
    .replace(/[^\p{L}\p{M}\p{N} -]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
  if (!safe) return "";
  const like = `"*${safe}*"`;
  // Phones are stored as bare digits: "98123 45678" finds 919812345678.
  const digits = safe.replace(/[ -]/g, "");
  const phone = /^\d{4,}$/.test(digits) ? [`phone.like."*${digits}*"`] : [];
  return [
    `customer_name.ilike.${like}`,
    `town.ilike.${like}`,
    `ref.ilike.${like}`,
    `pincode.like.${like}`,
    ...phone,
  ].join(",");
}

/**
 * Orders for one tab and an optional search. Open tabs (open, or one open
 * status) put the soonest needed-by first, the rest the newest first.
 * `more` is true when there were more than the limit. Null if unreadable.
 */
export async function listOrdersWith(
  client: Pick<SupabaseClient, "from">,
  filter: OrderFilter,
  search: OrderSearch | null,
): Promise<{ orders: OrderSummary[]; more: boolean } | null> {
  let query = client.from("orders").select(SUMMARY_COLUMNS);

  if (filter === "open") query = query.in("status", OPEN_ORDER_STATUSES);
  else if (filter !== "all") query = query.eq("status", filter);

  if (search && "ref" in search) query = query.eq("ref", search.ref);
  else if (search) {
    const or = textSearchFilter(search.text);
    if (or) query = query.or(or);
  }

  const soonestFirst =
    filter === "open" || (filter !== "all" && isOpenOrder(filter));
  query = soonestFirst
    ? query
        .order("needed_by", { ascending: true })
        .order("created_at", { ascending: true })
    : query.order("created_at", { ascending: false });

  // One extra row says whether there are more.
  const { data, error } = await query.limit(ORDER_LIST_LIMIT + 1);
  if (error) {
    console.error("[db] order list failed", error.code, error.message);
    return null;
  }
  const orders = (data ?? []).flatMap((row) => {
    const parsed = summaryRow.safeParse(row);
    return parsed.success ? [toOrderSummary(parsed.data)] : [];
  });
  return {
    orders: orders.slice(0, ORDER_LIST_LIMIT),
    more: orders.length > ORDER_LIST_LIMIT,
  };
}

const detailRow = summaryRow.extend({
  id: z.string(),
  phone: z.string().nullable(),
  pincode: z.string(),
  earliest_date: z.string(),
  note: z.string(),
  provider: z.string(),
  user_id: z.string().nullable(),
  order_items: z.array(
    z.object({
      position: z.number().int(),
      name: z.string(),
      variant_label: z.string().nullable(),
      fillings: fillingsColumn,
      qty: z.number().int(),
      unit_price_paise: z.number().int().nullable(),
      line_total_paise: z.number().int().nullable(),
    }),
  ),
  order_events: z.array(
    z.object({
      id: z.number().int(),
      kind: z.enum(["status", "note"]),
      status: z.enum(ORDER_STATUSES).nullable(),
      body: z.string().nullable(),
      actor_id: z.string().nullable(),
      created_at: z.string(),
    }),
  ),
});

type DetailRow = z.infer<typeof detailRow>;

/** An events row (order_events or enquiry_events), parsed. */
type EventRow<S extends string> = {
  id: number;
  kind: "status" | "note";
  status: S | null;
  body: string | null;
  actor_id: string | null;
  created_at: string;
};

/**
 * Event rows as history, oldest first, each actor named from the team
 * (null if unknown or not on it). Malformed rows are left out.
 */
export function toHistory<S extends string>(
  events: readonly EventRow<S>[],
  teamNames: ReadonlyMap<string, string>,
): DeskEvent<S>[] {
  const by = (id: string | null) => (id && teamNames.get(id)) || null;
  return [...events]
    .sort((a, b) => a.id - b.id)
    .flatMap((event): DeskEvent<S>[] => {
      const base = { at: event.created_at, by: by(event.actor_id) };
      if (event.kind === "status" && event.status) {
        return [{ kind: "status", status: event.status, ...base }];
      }
      if (event.kind === "note" && event.body) {
        return [{ kind: "note", body: event.body, ...base }];
      }
      return [];
    });
}

/**
 * Team members' names by account id, for history. Names are a nicety:
 * without them the history says "someone", so failures give an empty map.
 */
export async function teamNamesWith(
  client: Pick<SupabaseClient, "from">,
): Promise<Map<string, string>> {
  const { data } = await client.from("admins").select("user_id, name");
  const names = new Map<string, string>();
  for (const row of data ?? []) {
    const member = z
      .object({ user_id: z.string(), name: z.string() })
      .safeParse(row);
    if (member.success) names.set(member.data.user_id, member.data.name);
  }
  return names;
}

/**
 * A detail row as a domain order: lines in bag order, history oldest
 * first, each actor named from the team (null if unknown or not on it).
 */
export function toOrderDetail(
  row: DetailRow,
  teamNames: ReadonlyMap<string, string>,
): OrderDetail {
  const history: OrderEvent[] = toHistory(row.order_events, teamNames);

  return {
    ...toOrderSummary(row),
    phone: row.phone,
    pincode: row.pincode,
    earliestDate: row.earliest_date,
    note: row.note,
    provider: row.provider,
    hasAccount: row.user_id !== null,
    lines: [...row.order_items]
      .sort((a, b) => a.position - b.position)
      .map((item) => ({
        name: item.name,
        variantLabel: item.variant_label,
        fillings: toOrderFillings(item.fillings),
        qty: item.qty,
        unitPrice: item.unit_price_paise,
        lineTotal: item.line_total_paise,
      })),
    history,
  };
}

/**
 * One order by ref, with lines and history. Null when there is no such
 * order (or row level security hides it); "failed" if unreadable.
 */
export async function orderDetailWith(
  client: Pick<SupabaseClient, "from">,
  ref: string,
): Promise<OrderDetail | null | "failed"> {
  const [order, names] = await Promise.all([
    client
      .from("orders")
      .select(
        "id, ref, status, customer_name, phone, town, pincode, created_at, needed_by, earliest_date, note, provider, user_id, subtotal_paise, has_price_on_request, order_items (position, name, variant_label, fillings, qty, unit_price_paise, line_total_paise), order_events (id, kind, status, body, actor_id, created_at)",
      )
      .eq("ref", ref)
      .maybeSingle(),
    teamNamesWith(client),
  ]);
  if (order.error) {
    console.error(
      "[db] order read failed",
      order.error.code,
      order.error.message,
    );
    return "failed";
  }
  if (!order.data) return null;
  const parsed = detailRow.safeParse(order.data);
  if (!parsed.success) {
    console.error("[db] order row had an unexpected shape");
    return "failed";
  }
  return toOrderDetail(parsed.data, names);
}

/**
 * Move an order from `from` to `to`. Only if it is still `from`, so two
 * people (or a stale tab) can't overwrite each other: "stale" then.
 */
export async function setStatusWith(
  client: Pick<SupabaseClient, "from">,
  ref: string,
  from: OrderStatus,
  to: OrderStatus,
): Promise<StatusChangeResult> {
  const { data, error } = await client
    .from("orders")
    .update({ status: to })
    .eq("ref", ref)
    .eq("status", from)
    .select("ref");
  if (error) {
    console.error("[db] status change failed", error.code, error.message);
    return { status: "failed" };
  }
  return (data ?? []).length > 0 ? { status: "changed" } : { status: "stale" };
}

/** Add a private note to an order. False if it failed (logged). */
export async function addNoteWith(
  client: Pick<SupabaseClient, "from">,
  ref: string,
  body: string,
): Promise<boolean> {
  const order = await client
    .from("orders")
    .select("id")
    .eq("ref", ref)
    .maybeSingle();
  const id = z.object({ id: z.string() }).safeParse(order.data);
  if (order.error || !id.success) {
    console.error("[db] note: order not found", order.error?.code);
    return false;
  }
  const { error } = await client
    .from("order_events")
    .insert({ order_id: id.data.id, kind: "note", body });
  if (error) {
    console.error("[db] note save failed", error.code, error.message);
    return false;
  }
  return true;
}
