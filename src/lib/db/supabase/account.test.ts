import { describe, expect, it, vi } from "vitest";
import {
  MY_ORDERS_LIMIT,
  currentAccountWith,
  myOrdersWith,
  toMyOrder,
} from "./account";

const row = {
  ref: "RUHI-7K3M",
  status: "confirmed" as const,
  created_at: "2026-12-06T10:00:00+00:00",
  needed_by: "2026-12-20",
  subtotal_paise: 130000,
  has_price_on_request: true,
  order_items: [
    {
      position: 1,
      name: "Wedding Favour Pouch",
      variant_label: null,
      fillings: [
        {
          id: "cashew",
          name: "Roasted cashews",
          qty: 2,
          unit_price_paise: 9000,
        },
      ],
      qty: 25,
      line_total_paise: null,
    },
    {
      position: 0,
      name: "Cashew Thank-you Pouch",
      variant_label: "200 g",
      fillings: null,
      qty: 2,
      line_total_paise: 130000,
    },
  ],
};

/** A query builder that records its calls and resolves to `result`. */
function fakeFrom(result: { data: unknown; error: unknown }) {
  const calls: [string, unknown[]][] = [];
  const builder: Record<string, unknown> = {};
  for (const name of ["select", "eq", "order", "limit"]) {
    builder[name] = (...args: unknown[]) => {
      calls.push([name, args]);
      return builder;
    };
  }
  builder.then = (resolve: (value: unknown) => unknown) => resolve(result);
  return { client: { from: vi.fn(() => builder), auth: {} } as never, calls };
}

describe("toMyOrder", () => {
  it("maps a row and puts lines back in bag order", () => {
    expect(toMyOrder(row)).toEqual({
      ref: "RUHI-7K3M",
      status: "confirmed",
      placedAt: "2026-12-06T10:00:00+00:00",
      neededBy: "2026-12-20",
      subtotal: 130000,
      hasPriceOnRequest: true,
      lines: [
        {
          name: "Cashew Thank-you Pouch",
          variantLabel: "200 g",
          fillings: [],
          qty: 2,
          lineTotal: 130000,
        },
        {
          name: "Wedding Favour Pouch",
          variantLabel: null,
          fillings: [{ name: "Roasted cashews", qty: 2 }],
          qty: 25,
          lineTotal: null,
        },
      ],
    });
  });
});

describe("myOrdersWith", () => {
  it("asks for this account's orders, newest first, limited", async () => {
    const { client, calls } = fakeFrom({ data: [row], error: null });
    const orders = await myOrdersWith(client, "user-1");
    expect(orders).toHaveLength(1);
    expect(calls).toContainEqual(["eq", ["user_id", "user-1"]]);
    expect(calls).toContainEqual([
      "order",
      ["created_at", { ascending: false }],
    ]);
    expect(calls).toContainEqual(["limit", [MY_ORDERS_LIMIT]]);
  });

  it("skips rows that don't parse", async () => {
    const { client } = fakeFrom({
      data: [row, { ...row, status: "lost" }],
      error: null,
    });
    expect(await myOrdersWith(client, "user-1")).toHaveLength(1);
  });

  it("says null, not 'no orders', when the read fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { client } = fakeFrom({
      data: null,
      error: { code: "42501", message: "denied" },
    });
    expect(await myOrdersWith(client, "user-1")).toBeNull();
    error.mockRestore();
  });
});

describe("currentAccountWith", () => {
  const withClaims = (result: unknown) =>
    ({ auth: { getClaims: vi.fn(async () => result) } }) as never;

  it("returns the verified id and email", async () => {
    expect(
      await currentAccountWith(
        withClaims({
          data: { claims: { sub: "user-1", email: "a@example.com" } },
          error: null,
        }),
      ),
    ).toEqual({ id: "user-1", email: "a@example.com" });
  });

  it("is null when signed out, on error, or when it throws", async () => {
    expect(
      await currentAccountWith(withClaims({ data: null, error: null })),
    ).toBeNull();
    expect(
      await currentAccountWith(
        withClaims({ data: null, error: { message: "bad jwt" } }),
      ),
    ).toBeNull();
    const throwing = {
      auth: {
        getClaims: vi.fn(async () => {
          throw new Error("network");
        }),
      },
    } as never;
    expect(await currentAccountWith(throwing)).toBeNull();
  });
});
