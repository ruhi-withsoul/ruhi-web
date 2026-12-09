import { describe, expect, it, vi } from "vitest";
import type { NewOrder } from "../types";
import { saveOrderWith, toCreateOrderArgs } from "./orders";

const order: NewOrder = {
  ref: "RUHI-7K3M",
  provider: "whatsapp",
  customerName: "Anjali Menon",
  phone: "919812345678",
  town: "Thrissur",
  pincode: "680001",
  neededBy: "2026-12-12",
  earliestDate: "2026-12-10",
  note: "",
  subtotal: 130000,
  hasPriceOnRequest: true,
  userId: null,
  lines: [
    {
      productId: "pouch",
      variantId: "200g",
      name: "Cashew Thank-you Pouch",
      variantLabel: "200 g",
      fillings: null,
      qty: 2,
      unitPrice: 65000,
      lineTotal: 130000,
    },
    {
      productId: "favours",
      variantId: null,
      name: "Wedding Favour Pouch",
      variantLabel: null,
      fillings: null,
      qty: 25,
      unitPrice: null,
      lineTotal: null,
    },
    {
      productId: "fyo",
      variantId: null,
      name: "Fill-your-own Pouch",
      variantLabel: null,
      fillings: [
        { id: "cashew", name: "Roasted cashews", qty: 2, unitPrice: 9000 },
      ],
      qty: 1,
      unitPrice: 30000,
      lineTotal: 30000,
    },
  ],
};

const ID = "6f1c2c1e-8a4b-4d4f-9a51-2f1e0f3b7c11";

function clientReturning(result: { data: unknown; error: unknown }) {
  return { rpc: vi.fn(async () => result) } as never;
}

describe("toCreateOrderArgs", () => {
  it("maps the order to create_order's snake_case arguments", () => {
    expect(toCreateOrderArgs(order)).toEqual({
      p_order: {
        ref: "RUHI-7K3M",
        provider: "whatsapp",
        customer_name: "Anjali Menon",
        phone: "919812345678",
        town: "Thrissur",
        pincode: "680001",
        needed_by: "2026-12-12",
        earliest_date: "2026-12-10",
        note: "",
        subtotal_paise: 130000,
        has_price_on_request: true,
        user_id: null,
      },
      p_items: [
        {
          product_id: "pouch",
          variant_id: "200g",
          name: "Cashew Thank-you Pouch",
          variant_label: "200 g",
          fillings: null,
          qty: 2,
          unit_price_paise: 65000,
          line_total_paise: 130000,
        },
        {
          product_id: "favours",
          variant_id: null,
          name: "Wedding Favour Pouch",
          variant_label: null,
          fillings: null,
          qty: 25,
          unit_price_paise: null,
          line_total_paise: null,
        },
        {
          product_id: "fyo",
          variant_id: null,
          name: "Fill-your-own Pouch",
          variant_label: null,
          fillings: [
            {
              id: "cashew",
              name: "Roasted cashews",
              qty: 2,
              unit_price_paise: 9000,
            },
          ],
          qty: 1,
          unit_price_paise: 30000,
          line_total_paise: 30000,
        },
      ],
    });
  });
});

describe("saveOrderWith", () => {
  it("calls create_order once and returns the new id", async () => {
    const client = clientReturning({ data: ID, error: null });
    expect(await saveOrderWith(client, order)).toEqual({
      status: "saved",
      id: ID,
    });
    expect(
      (client as { rpc: ReturnType<typeof vi.fn> }).rpc,
    ).toHaveBeenCalledWith("create_order", toCreateOrderArgs(order));
  });

  it("reports a taken ref", async () => {
    const client = clientReturning({
      data: null,
      error: { code: "23505", message: "duplicate key" },
    });
    expect(await saveOrderWith(client, order)).toEqual({
      status: "duplicateRef",
    });
  });

  it("logs other errors without row details, and never throws", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const failing = clientReturning({
      data: null,
      error: {
        code: "23514",
        message: "check constraint",
        details: "Failing row contains (Anjali Menon, 680001)",
      },
    });
    expect(await saveOrderWith(failing, order)).toEqual({ status: "failed" });
    expect(JSON.stringify(error.mock.calls)).not.toContain("Anjali");

    const throwing = {
      rpc: vi.fn(async () => {
        throw new Error("network");
      }),
    } as never;
    expect(await saveOrderWith(throwing, order)).toEqual({ status: "failed" });
    error.mockRestore();
  });

  it("refuses a reply without an order id", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const client = clientReturning({ data: "not-a-uuid", error: null });
    expect(await saveOrderWith(client, order)).toEqual({ status: "failed" });
    error.mockRestore();
  });
});
