import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";
import type { OrderStep, TrackedOrder } from "../types";
import { MY_ORDER_COLUMNS, orderRow, toMyOrder } from "./account";

/*
 * /track: one order by its ref and the phone given at checkout. Runs with
 * the secret key (the public roles read no orders), so the columns asked
 * for are the whole of what a visitor can learn: what was ordered and its
 * steps. Never the name, address, note, or the team's notes.
 */

const trackRow = orderRow.extend({
  order_events: z.array(
    z.object({
      id: z.number().int(),
      kind: z.enum(["status", "note"]),
      status: z.enum(ORDER_STATUSES).nullable(),
      created_at: z.string(),
    }),
  ),
});

/** A row as a tracked order: status changes only, oldest first. */
export function toTrackedOrder(row: z.infer<typeof trackRow>): TrackedOrder {
  const steps: OrderStep[] = [...row.order_events]
    .sort((a, b) => a.id - b.id)
    .flatMap((event) =>
      event.kind === "status" && event.status
        ? [{ status: event.status, at: event.created_at }]
        : [],
    );
  return { ...toMyOrder(row), steps };
}

/**
 * The order with this ref and phone (both in stored form), or null when
 * none matches either way: a wrong ref and a wrong phone look the same.
 * "failed" if unreadable (logged without the phone).
 */
export async function trackOrderWith(
  client: Pick<SupabaseClient, "from">,
  ref: string,
  phone: string,
): Promise<TrackedOrder | null | "failed"> {
  const { data, error } = await client
    .from("orders")
    .select(`${MY_ORDER_COLUMNS}, order_events (id, kind, status, created_at)`)
    .eq("ref", ref)
    .eq("phone", phone)
    .eq("order_events.kind", "status")
    .maybeSingle();
  if (error) {
    console.error("[db] track read failed", error.code, error.message);
    return "failed";
  }
  if (!data) return null;
  const parsed = trackRow.safeParse(data);
  if (!parsed.success) {
    console.error("[db] tracked order had an unexpected shape");
    return "failed";
  }
  return toTrackedOrder(parsed.data);
}
