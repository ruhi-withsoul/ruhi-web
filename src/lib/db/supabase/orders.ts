import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { NewOrder, SaveOrderResult } from "../types";

/** Postgres unique_violation: the only error we can act on (a new ref). */
const UNIQUE_VIOLATION = "23505";

/** The arguments of public.create_order (supabase/migrations). */
export type CreateOrderArgs = {
  p_order: {
    ref: string;
    provider: string;
    customer_name: string;
    phone: string;
    town: string;
    pincode: string;
    needed_by: string;
    earliest_date: string;
    note: string;
    subtotal_paise: number;
    has_price_on_request: boolean;
    user_id: string | null;
  };
  p_items: {
    product_id: string;
    variant_id: string | null;
    name: string;
    variant_label: string | null;
    /** Null for a line that isn't fill-your-own. */
    fillings:
      | { id: string; name: string; qty: number; unit_price_paise: number }[]
      | null;
    qty: number;
    unit_price_paise: number | null;
    line_total_paise: number | null;
  }[];
};

/** Domain order → the function's snake_case arguments. */
export function toCreateOrderArgs(order: NewOrder): CreateOrderArgs {
  return {
    p_order: {
      ref: order.ref,
      provider: order.provider,
      customer_name: order.customerName,
      phone: order.phone,
      town: order.town,
      pincode: order.pincode,
      needed_by: order.neededBy,
      earliest_date: order.earliestDate,
      note: order.note,
      subtotal_paise: order.subtotal,
      has_price_on_request: order.hasPriceOnRequest,
      user_id: order.userId,
    },
    p_items: order.lines.map((line) => ({
      product_id: line.productId,
      variant_id: line.variantId,
      name: line.name,
      variant_label: line.variantLabel,
      fillings:
        line.fillings?.map((filling) => ({
          id: filling.id,
          name: filling.name,
          qty: filling.qty,
          unit_price_paise: filling.unitPrice,
        })) ?? null,
      qty: line.qty,
      unit_price_paise: line.unitPrice,
      line_total_paise: line.lineTotal,
    })),
  };
}

const orderId = z.uuid();

/**
 * Save an order and its lines in one transaction (create_order). Never
 * throws: a failure is logged without customer details and reported as
 * "failed".
 */
export async function saveOrderWith(
  client: Pick<SupabaseClient, "rpc">,
  order: NewOrder,
): Promise<SaveOrderResult> {
  try {
    const { data, error } = await client.rpc(
      "create_order",
      toCreateOrderArgs(order),
    );
    if (error) {
      if (error.code === UNIQUE_VIOLATION) return { status: "duplicateRef" };
      // Code and message only: details can echo row values (names, pincodes).
      console.error("[db] create_order failed", error.code, error.message);
      return { status: "failed" };
    }
    const id = orderId.safeParse(data);
    if (!id.success) {
      console.error("[db] create_order returned no order id");
      return { status: "failed" };
    }
    return { status: "saved", id: id.data };
  } catch (error) {
    console.error("[db] create_order threw", error);
    return { status: "failed" };
  }
}
