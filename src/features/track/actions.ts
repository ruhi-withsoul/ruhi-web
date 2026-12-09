"use server";

import { trackOrder, type TrackedOrder } from "@/lib/db";
import { checkTrack, type TrackErrors } from "./details";

export type FindOrderResult =
  | { ok: true; order: TrackedOrder }
  | { ok: false; problem: "invalid"; errors: TrackErrors }
  /** No order has this ref with this phone: we never say which was wrong. */
  | { ok: false; problem: "notFound" }
  | { ok: false; problem: "failed" };

/**
 * Find an order by its ref and the phone given at checkout. Both are read
 * again here, whatever the form checked. The answer is the same for a
 * wrong ref and a wrong phone, so neither can be confirmed on its own.
 */
export async function findOrderAction(
  input: unknown,
): Promise<FindOrderResult> {
  const check = checkTrack(input);
  if (!check.ok) return { ok: false, problem: "invalid", errors: check.errors };
  const order = await trackOrder(check.query.ref, check.query.phone);
  if (order === "failed") return { ok: false, problem: "failed" };
  if (!order) return { ok: false, problem: "notFound" };
  return { ok: true, order };
}
