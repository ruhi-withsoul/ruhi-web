import { describe, expect, it } from "vitest";
import type { MyOrder, OrderStatus } from "@/lib/db";
import { groupOrders } from "./order-groups";

function order(ref: string, status: OrderStatus): MyOrder {
  return {
    ref,
    status,
    placedAt: "2026-12-01T10:00:00Z",
    neededBy: "2026-12-20",
    subtotal: 50000,
    hasPriceOnRequest: false,
    lines: [],
  };
}

describe("groupOrders", () => {
  it("puts new and confirmed orders in progress, the rest earlier", () => {
    const { current, past } = groupOrders([
      order("R-4", "new"),
      order("R-3", "delivered"),
      order("R-2", "confirmed"),
      order("R-1", "cancelled"),
    ]);
    expect(current.map((o) => o.ref)).toEqual(["R-4", "R-2"]);
    expect(past.map((o) => o.ref)).toEqual(["R-3", "R-1"]);
  });

  it("returns two empty groups for no orders", () => {
    expect(groupOrders([])).toEqual({ current: [], past: [] });
  });
});
