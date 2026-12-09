import { describe, expect, it, vi } from "vitest";
import { trackOrderWith } from "./track";

const row = {
  ref: "RUHI-7K3M",
  status: "dispatched" as const,
  created_at: "2026-12-06T10:00:00+00:00",
  needed_by: "2026-12-20",
  subtotal_paise: 36000,
  has_price_on_request: false,
  order_items: [
    {
      position: 0,
      name: "Fill-your-own Pouch",
      variant_label: null,
      fillings: null,
      qty: 1,
      line_total_paise: 36000,
    },
  ],
  order_events: [
    {
      id: 9,
      kind: "status",
      status: "dispatched",
      created_at: "2026-12-09T08:00:00+00:00",
    },
    {
      id: 4,
      kind: "status",
      status: "confirmed",
      created_at: "2026-12-07T08:00:00+00:00",
    },
    // Belt and braces: the query asks for status rows only.
    { id: 5, kind: "note", status: null, created_at: "2026-12-07T09:00:00Z" },
  ],
};

/** A query builder that records its calls and resolves to `result`. */
function fakeFrom(result: { data: unknown; error: unknown }) {
  const calls: [string, unknown[]][] = [];
  const builder: Record<string, unknown> = {};
  for (const name of ["select", "eq"]) {
    builder[name] = (...args: unknown[]) => {
      calls.push([name, args]);
      return builder;
    };
  }
  builder.maybeSingle = () => Promise.resolve(result);
  return { client: { from: vi.fn(() => builder) } as never, calls };
}

describe("trackOrderWith", () => {
  it("finds the order by ref and phone, with its steps oldest first", async () => {
    const { client, calls } = fakeFrom({ data: row, error: null });
    const order = await trackOrderWith(client, "RUHI-7K3M", "919812345678");

    expect(calls).toContainEqual(["eq", ["ref", "RUHI-7K3M"]]);
    expect(calls).toContainEqual(["eq", ["phone", "919812345678"]]);
    expect(order).toMatchObject({
      ref: "RUHI-7K3M",
      status: "dispatched",
      steps: [
        { status: "confirmed", at: "2026-12-07T08:00:00+00:00" },
        { status: "dispatched", at: "2026-12-09T08:00:00+00:00" },
      ],
    });
  });

  it("asks for nothing a visitor shouldn't see", async () => {
    const { client, calls } = fakeFrom({ data: null, error: null });
    await trackOrderWith(client, "RUHI-7K3M", "919812345678");
    const columns = calls.find(([name]) => name === "select")?.[1][0];
    for (const secret of ["customer_name", "town", "pincode", "note", "body"]) {
      expect(String(columns)).not.toMatch(new RegExp(`\\b${secret}\\b`));
    }
  });

  it("is null when nothing matches, and 'failed' when unreadable", async () => {
    const missing = fakeFrom({ data: null, error: null });
    expect(
      await trackOrderWith(missing.client, "RUHI-7K3M", "919812345678"),
    ).toBeNull();

    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = fakeFrom({
      data: null,
      error: { code: "500", message: "x" },
    });
    expect(
      await trackOrderWith(broken.client, "RUHI-7K3M", "919812345678"),
    ).toBe("failed");
    expect(error).not.toHaveBeenCalledWith(
      expect.anything(),
      expect.stringContaining("9812345678"),
    );
    error.mockRestore();
  });
});
