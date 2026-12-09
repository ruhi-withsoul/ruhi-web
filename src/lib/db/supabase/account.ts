import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";
import { type Account, type MyOrder, type Profile } from "../types";
import { fillingsColumn, toOrderFillings } from "./order-fillings";

/*
 * Reads and writes as the signed-in customer. Every query goes through the
 * session client, so row level security limits it to their own rows; the
 * filters here are for clarity, not safety.
 */

type Client = Pick<SupabaseClient, "auth" | "from">;

/** How many orders "Your orders" shows, newest first. */
export const MY_ORDERS_LIMIT = 50;

/** The verified account, or null when signed out or the session is bad. */
export async function currentAccountWith(
  client: Pick<SupabaseClient, "auth">,
): Promise<Account | null> {
  try {
    const { data, error } = await client.auth.getClaims();
    if (error || !data) return null;
    const email = data.claims.email;
    return {
      id: data.claims.sub,
      email: typeof email === "string" && email ? email : null,
    };
  } catch {
    return null;
  }
}

const profileRow = z.object({
  name: z.string(),
  // Added later: a profile saved before has the column's default, "".
  phone: z.string(),
  town: z.string(),
  pincode: z.string(),
});

export async function profileWith(
  client: Client,
  accountId: string,
): Promise<Profile | null> {
  const { data, error } = await client
    .from("profiles")
    .select("name, phone, town, pincode")
    .eq("id", accountId)
    .maybeSingle();
  if (error) {
    console.error("[db] profile read failed", error.code, error.message);
    return null;
  }
  const parsed = profileRow.safeParse(data);
  return parsed.success ? parsed.data : null;
}

/** Create or update the profile. False if it failed (already logged). */
export async function saveProfileWith(
  client: Client,
  accountId: string,
  profile: Profile,
): Promise<boolean> {
  const { error } = await client
    .from("profiles")
    .upsert({ id: accountId, ...profile }, { onConflict: "id" });
  if (error) {
    console.error("[db] profile save failed", error.code, error.message);
    return false;
  }
  return true;
}

/** An orders row with its lines, as "Your orders" and /track read it. */
export const MY_ORDER_COLUMNS =
  "ref, status, created_at, needed_by, subtotal_paise, has_price_on_request, order_items (position, name, variant_label, fillings, qty, line_total_paise)";

export const orderRow = z.object({
  ref: z.string(),
  status: z.enum(ORDER_STATUSES),
  created_at: z.string(),
  needed_by: z.string(),
  subtotal_paise: z.number().int(),
  has_price_on_request: z.boolean(),
  order_items: z.array(
    z.object({
      position: z.number().int(),
      name: z.string(),
      variant_label: z.string().nullable(),
      fillings: fillingsColumn,
      qty: z.number().int(),
      line_total_paise: z.number().int().nullable(),
    }),
  ),
});

/** A row from the orders query as a domain order; lines in bag order. */
export function toMyOrder(row: z.infer<typeof orderRow>): MyOrder {
  return {
    ref: row.ref,
    status: row.status,
    placedAt: row.created_at,
    neededBy: row.needed_by,
    subtotal: row.subtotal_paise,
    hasPriceOnRequest: row.has_price_on_request,
    lines: [...row.order_items]
      .sort((a, b) => a.position - b.position)
      .map((item) => ({
        name: item.name,
        variantLabel: item.variant_label,
        fillings: toOrderFillings(item.fillings),
        qty: item.qty,
        lineTotal: item.line_total_paise,
      })),
  };
}

/**
 * The customer's orders, newest first; null if they couldn't be read
 * (already logged), so the page doesn't say "no orders" by mistake. Rows
 * that don't parse are skipped.
 */
export async function myOrdersWith(
  client: Client,
  accountId: string,
): Promise<MyOrder[] | null> {
  const { data, error } = await client
    .from("orders")
    .select(MY_ORDER_COLUMNS)
    .eq("user_id", accountId)
    .order("created_at", { ascending: false })
    .limit(MY_ORDERS_LIMIT);
  if (error) {
    console.error("[db] orders read failed", error.code, error.message);
    return null;
  }
  return (data ?? []).flatMap((row) => {
    const parsed = orderRow.safeParse(row);
    return parsed.success ? [toMyOrder(parsed.data)] : [];
  });
}
