import { afterEach, describe, expect, it, vi } from "vitest";
import {
  enquiryCountsWith,
  setEnquiryStatusWith,
  toEnquiryDetail,
} from "./admin-enquiries";

afterEach(() => vi.restoreAllMocks());

const row = {
  ref: "ENQ-7K3M",
  status: "replied" as const,
  customer_name: "Anjali Menon",
  town: "Thrissur",
  created_at: "2026-12-09T06:30:00Z",
  occasion: "wedding" as const,
  event_date: null,
  pieces: "200-350" as const,
  budget: "unsure" as const,
  pincode: "680001",
  packaging: "box" as const,
  extras: ["tags" as const],
  theme: "",
  note: "",
  provider: "whatsapp",
  user_id: "user-1",
  enquiry_events: [
    {
      id: 2,
      kind: "note" as const,
      status: null,
      body: "Sent three samples",
      actor_id: "admin-1",
      created_at: "2026-12-10T05:00:00Z",
    },
    {
      id: 1,
      kind: "status" as const,
      status: "replied" as const,
      body: null,
      actor_id: "someone-else",
      created_at: "2026-12-10T04:00:00Z",
    },
  ],
};

describe("toEnquiryDetail", () => {
  it("maps the row, with history oldest first and named by the team", () => {
    const detail = toEnquiryDetail(row, new Map([["admin-1", "Nithin"]]));
    expect(detail).toMatchObject({
      ref: "ENQ-7K3M",
      customerName: "Anjali Menon",
      placedAt: "2026-12-09T06:30:00Z",
      eventDate: null,
      hasAccount: true,
      extras: ["tags"],
    });
    expect(detail.history).toEqual([
      {
        kind: "status",
        status: "replied",
        at: "2026-12-10T04:00:00Z",
        by: null,
      },
      {
        kind: "note",
        body: "Sent three samples",
        at: "2026-12-10T05:00:00Z",
        by: "Nithin",
      },
    ]);
  });
});

describe("enquiryCountsWith", () => {
  it("reads the counts", async () => {
    const counts = { new: 2, replied: 1, booked: 0, closed: 4 };
    const client = { rpc: vi.fn(async () => ({ data: counts, error: null })) };
    await expect(enquiryCountsWith(client as never)).resolves.toEqual(counts);
  });

  it("is null when unreadable", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const client = {
      rpc: vi.fn(async () => ({
        data: null,
        error: { code: "x", message: "" },
      })),
    };
    await expect(enquiryCountsWith(client as never)).resolves.toBeNull();
  });
});

describe("setEnquiryStatusWith", () => {
  function clientReturning(data: unknown[]) {
    const calls: unknown[][] = [];
    const chain = {
      update: (...args: unknown[]) => (calls.push(["update", ...args]), chain),
      eq: (...args: unknown[]) => (calls.push(["eq", ...args]), chain),
      select: async () => ({ data, error: null }),
    };
    return { client: { from: () => chain } as never, calls };
  }

  it("changes it only if it is still `from`", async () => {
    const fake = clientReturning([{ ref: "ENQ-7K3M" }]);
    await expect(
      setEnquiryStatusWith(fake.client, "ENQ-7K3M", "new", "replied"),
    ).resolves.toEqual({ status: "changed" });
    expect(fake.calls).toContainEqual(["eq", "status", "new"]);
  });

  it("says stale when someone got there first", async () => {
    const fake = clientReturning([]);
    await expect(
      setEnquiryStatusWith(fake.client, "ENQ-7K3M", "new", "replied"),
    ).resolves.toEqual({ status: "stale" });
  });
});
