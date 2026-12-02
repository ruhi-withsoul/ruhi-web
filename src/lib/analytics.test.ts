import { afterEach, describe, expect, it, vi } from "vitest";

const sent = vi.hoisted(() => vi.fn());
vi.mock("@vercel/analytics", () => ({ track: sent }));

import { analyticsPayload, subtotalBucket, track } from "./analytics";

afterEach(() => sent.mockReset());

describe("track", () => {
  it("sends the allowed properties, in snake_case", () => {
    track("add_to_bag", { productSlug: "the-ruhi-box", qty: 2 });
    expect(sent).toHaveBeenCalledWith("add_to_bag", {
      product_slug: "the-ruhi-box",
      qty: 2,
    });
  });

  it("strips anything outside the event's schema", () => {
    const line = {
      productSlug: "the-ruhi-box",
      qty: 1,
      name: "Anjali Menon",
      phone: "+91 98123 45678",
      pincode: "682001",
      note: "Happy birthday, Amma",
    };
    // A caller passing a bigger object than the type allows.
    track("whatsapp_product_click", line as never);
    expect(sent).toHaveBeenCalledWith("whatsapp_product_click", {
      product_slug: "the-ruhi-box",
      qty: 1,
    });
    const payload = JSON.stringify(sent.mock.calls);
    for (const secret of ["Anjali", "98123", "682001", "Amma"])
      expect(payload).not.toContain(secret);
  });

  it("sends an event with no properties as empty", () => {
    track("whatsapp_callout_click", { message: "Hello" } as never);
    expect(sent).toHaveBeenCalledWith("whatsapp_callout_click", {});
  });

  it("drops the event when an allowed field holds something else", () => {
    // Free text where a slug belongs: not sent at all.
    track("add_to_bag", { productSlug: "Anjali, 98123 45678", qty: 1 });
    track("open_bag", { lineCount: -1 });
    track("checkout_submitted", {
      lineCount: 2,
      subtotalBucket: "1250" as never,
    });
    expect(sent).not.toHaveBeenCalled();
  });

  it("never throws, even if sending fails", () => {
    sent.mockImplementationOnce(() => {
      throw new Error("blocked");
    });
    expect(() => track("open_bag", { lineCount: 1 })).not.toThrow();
  });
});

describe("analyticsPayload", () => {
  it("is null for an unknown shape and an object for a valid one", () => {
    expect(analyticsPayload("open_bag", { lineCount: "3" })).toBeNull();
    expect(analyticsPayload("open_bag", { lineCount: 3 })).toEqual({
      line_count: 3,
    });
  });
});

describe("subtotalBucket", () => {
  it.each([
    [0, "0"],
    [100, "1-499"],
    [49_999, "1-499"],
    [50_000, "500-999"],
    [125_000, "1000-2499"],
    [250_000, "2500-4999"],
    [999_999_00, "5000+"],
  ])("%i paise → %s", (paise, bucket) => {
    expect(subtotalBucket(paise)).toBe(bucket);
  });
});
