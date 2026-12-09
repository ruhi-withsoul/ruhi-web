import { describe, expect, it, vi } from "vitest";
import {
  ORDER_LIST_LIMIT,
  listOrdersWith,
  overviewWith,
  setStatusWith,
  textSearchFilter,
  toOrderDetail,
  toOrderSummary,
} from "./admin";

const summary = {
  ref: "RUHI-7K3M",
  status: "new" as const,
  customer_name: "Anjali",
  town: "Kochi",
  created_at: "2026-12-06T10:00:00+00:00",
  needed_by: "2026-12-20",
  subtotal_paise: 130000,
  has_price_on_request: true,
  order_items: [{ qty: 2 }, { qty: 25 }],
};

/** A query builder that records its calls and resolves to `result`. */
function fakeFrom(result: { data: unknown; error: unknown }) {
  const calls: [string, unknown[]][] = [];
  const builder: Record<string, unknown> = {};
  for (const name of ["select", "eq", "in", "or", "order", "limit", "update"]) {
    builder[name] = (...args: unknown[]) => {
      calls.push([name, args]);
      return builder;
    };
  }
  builder.then = (resolve: (value: unknown) => unknown) => resolve(result);
  return { client: { from: vi.fn(() => builder) } as never, calls };
}

describe("toOrderSummary", () => {
  it("maps a row and adds up the items", () => {
    expect(toOrderSummary(summary)).toEqual({
      ref: "RUHI-7K3M",
      status: "new",
      customerName: "Anjali",
      town: "Kochi",
      placedAt: "2026-12-06T10:00:00+00:00",
      neededBy: "2026-12-20",
      subtotal: 130000,
      hasPriceOnRequest: true,
      itemCount: 27,
    });
  });
});

describe("toOrderDetail", () => {
  const row = {
    ...summary,
    id: "b3c1f1de-0000-4000-8000-000000000000",
    phone: "919812345678",
    pincode: "682001",
    earliest_date: "2026-12-08",
    note: "Gold ribbon, please",
    provider: "whatsapp",
    user_id: null,
    order_items: [
      {
        position: 1,
        name: "Wedding Favour Pouch",
        variant_label: null,
        fillings: [
          { id: "dates", name: "Dates", qty: 1, unit_price_paise: 6000 },
        ],
        qty: 25,
        unit_price_paise: null,
        line_total_paise: null,
      },
      {
        position: 0,
        name: "Cashew Thank-you Pouch",
        variant_label: "200 g",
        fillings: null,
        qty: 2,
        unit_price_paise: 65000,
        line_total_paise: 130000,
      },
    ],
    order_events: [
      {
        id: 9,
        kind: "note" as const,
        status: null,
        body: "Paid by UPI",
        actor_id: "u-2",
        created_at: "2026-12-06T12:00:00+00:00",
      },
      {
        id: 4,
        kind: "status" as const,
        status: "confirmed" as const,
        body: null,
        actor_id: "u-1",
        created_at: "2026-12-06T11:00:00+00:00",
      },
      {
        id: 12,
        kind: "status" as const,
        status: "delivered" as const,
        body: null,
        actor_id: null,
        created_at: "2026-12-07T09:00:00+00:00",
      },
    ],
  };

  const detail = toOrderDetail(row, new Map([["u-1", "Nithin"]]));

  it("puts lines in bag order and counts every item", () => {
    expect(detail.lines.map((line) => line.name)).toEqual([
      "Cashew Thank-you Pouch",
      "Wedding Favour Pouch",
    ]);
    expect(detail.itemCount).toBe(27);
    expect(detail.lines.map((line) => line.fillings)).toEqual([
      [],
      [{ name: "Dates", qty: 1 }],
    ]);
    expect(detail.hasAccount).toBe(false);
    expect(detail.phone).toBe("919812345678");
  });

  it("orders the history oldest first and names the team", () => {
    expect(detail.history).toEqual([
      {
        kind: "status",
        status: "confirmed",
        at: "2026-12-06T11:00:00+00:00",
        by: "Nithin",
      },
      // Not on the team (any more): no name.
      {
        kind: "note",
        body: "Paid by UPI",
        at: "2026-12-06T12:00:00+00:00",
        by: null,
      },
      // Changed outside the site.
      {
        kind: "status",
        status: "delivered",
        at: "2026-12-07T09:00:00+00:00",
        by: null,
      },
    ]);
  });
});

describe("textSearchFilter", () => {
  it("looks in name, town, ref and pincode, quoted", () => {
    expect(textSearchFilter("Anjali K")).toBe(
      'customer_name.ilike."*Anjali K*",town.ilike."*Anjali K*",ref.ilike."*Anjali K*",pincode.like."*Anjali K*"',
    );
  });

  it("looks in phones too for a number, spaces and hyphens ignored", () => {
    expect(textSearchFilter("98123 45678")).toContain(
      'phone.like."*9812345678*"',
    );
    expect(textSearchFilter("Anjali 98")).not.toContain("phone");
  });

  it("drops PostgREST syntax so a search can't add filters", () => {
    expect(textSearchFilter('a"),status.eq.new,(b*')).toBe(
      textSearchFilter("a status eq new b"),
    );
    expect(textSearchFilter('",.()*\\')).toBe("");
  });

  it("keeps letters from any script", () => {
    expect(textSearchFilter("കൊച്ചി")).toContain("*കൊച്ചി*");
  });
});

describe("listOrdersWith", () => {
  it("shows open orders soonest needed first", async () => {
    const { client, calls } = fakeFrom({ data: [summary], error: null });
    const result = await listOrdersWith(client, "open", null);
    expect(result?.orders).toHaveLength(1);
    expect(calls).toContainEqual([
      "in",
      ["status", ["new", "confirmed", "ready", "dispatched"]],
    ]);
    expect(calls).toContainEqual(["order", ["needed_by", { ascending: true }]]);
  });

  it("shows finished orders newest first, searched by exact ref", async () => {
    const { client, calls } = fakeFrom({ data: [], error: null });
    await listOrdersWith(client, "delivered", { ref: "RUHI-7K3M" });
    expect(calls).toContainEqual(["eq", ["status", "delivered"]]);
    expect(calls).toContainEqual(["eq", ["ref", "RUHI-7K3M"]]);
    expect(calls).toContainEqual([
      "order",
      ["created_at", { ascending: false }],
    ]);
  });

  it("says when there are more than it shows", async () => {
    const rows = Array.from({ length: ORDER_LIST_LIMIT + 1 }, () => summary);
    const { client } = fakeFrom({ data: rows, error: null });
    const result = await listOrdersWith(client, "all", null);
    expect(result?.orders).toHaveLength(ORDER_LIST_LIMIT);
    expect(result?.more).toBe(true);
  });

  it("is null when the read fails, so the desk doesn't say 'no orders'", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { client } = fakeFrom({ data: null, error: { code: "42501" } });
    expect(await listOrdersWith(client, "all", null)).toBeNull();
    spy.mockRestore();
  });
});

describe("setStatusWith", () => {
  it("changes only an order still in the expected status", async () => {
    const { client, calls } = fakeFrom({
      data: [{ ref: "RUHI-7K3M" }],
      error: null,
    });
    expect(
      await setStatusWith(client, "RUHI-7K3M", "new", "confirmed"),
    ).toEqual({ status: "changed" });
    expect(calls).toContainEqual(["update", [{ status: "confirmed" }]]);
    expect(calls).toContainEqual(["eq", ["status", "new"]]);
  });

  it("is stale when nothing matched (someone got there first)", async () => {
    const { client } = fakeFrom({ data: [], error: null });
    expect(
      await setStatusWith(client, "RUHI-7K3M", "new", "confirmed"),
    ).toEqual({ status: "stale" });
  });
});

describe("overviewWith", () => {
  it("maps the database's counts", async () => {
    const rpc = vi.fn(async () => ({
      data: {
        new: 2,
        confirmed: 1,
        ready: 4,
        dispatched: 1,
        delivered: 5,
        cancelled: 0,
        overdue: 1,
        due_soon: 2,
        open_value_paise: 60000,
        delivered_this_month: 3,
      },
      error: null,
    }));
    expect(await overviewWith({ rpc } as never, "2026-12-06", 3)).toEqual({
      counts: {
        new: 2,
        confirmed: 1,
        ready: 4,
        dispatched: 1,
        delivered: 5,
        cancelled: 0,
      },
      overdue: 1,
      dueSoon: 2,
      openValue: 60000,
      deliveredThisMonth: 3,
    });
    expect(rpc).toHaveBeenCalledWith("order_overview", {
      p_today: "2026-12-06",
      p_soon_days: 3,
    });
  });
});
