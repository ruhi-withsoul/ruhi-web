import "server-only";
import { env } from "@/config/env";
import { getServerClient } from "./supabase/client";
import { saveOrderWith } from "./supabase/orders";
import type { NewOrder, SaveOrderResult } from "./types";

/*
 * The site's database, server only. App code imports "@/lib/db" and
 * nothing below it; only lib/db/supabase knows Supabase (ESLint enforces).
 */

export type * from "./types";

/**
 * Save a new order with its lines, both or neither. Never throws.
 * "duplicateRef" means try again with a new ref.
 */
export async function saveOrder(order: NewOrder): Promise<SaveOrderResult> {
  if (env.DB_SOURCE === "off") return { status: "skipped" };
  try {
    return await saveOrderWith(getServerClient(), order);
  } catch (error) {
    console.error("[db] saveOrder failed", error);
    return { status: "failed" };
  }
}
