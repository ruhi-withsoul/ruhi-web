import { describe, expect, it, vi } from "vitest";
import { ENQUIRY_REF_PATTERN } from "@/features/checkout/ref";
import type { NewEnquiry, SaveEnquiryResult } from "@/lib/db";
import type { EnquiryForm } from "./details";
import { CHECK_MESSAGE, prepareEnquiry } from "./prepare";

const form: EnquiryForm = {
  occasion: "engagement",
  eventDate: "2027-01-20",
  dateNotFixed: false,
  pieces: "100-200",
  budget: "unsure",
  packaging: "box",
  extras: [],
  theme: "",
  name: "Rahul",
  town: "Kochi",
  pincode: "682001",
  note: "Mostly family.",
};

// 9 Dec 2026, midday in India.
const now = () => new Date("2026-12-09T06:30:00Z");

describe("prepareEnquiry", () => {
  it("gives a checked enquiry a ref", async () => {
    const result = await prepareEnquiry(form, { now });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.ref).toMatch(ENQUIRY_REF_PATTERN);
    expect(result.draft.enquiry.occasion).toBe("engagement");
  });

  it("says what to fix, and saves nothing", async () => {
    const saveEnquiry = vi.fn();
    const result = await prepareEnquiry(
      { ...form, name: "" },
      { now, saveEnquiry },
    );
    expect(result).toMatchObject({
      ok: false,
      message: CHECK_MESSAGE,
      errors: { name: expect.any(String) },
    });
    expect(saveEnquiry).not.toHaveBeenCalled();
  });

  it("saves it with the provider and the signed-in account", async () => {
    const saveEnquiry = vi.fn(async (): Promise<SaveEnquiryResult> => ({
      status: "saved",
      id: "x",
    }));
    await prepareEnquiry(form, {
      now,
      createRef: () => "ENQ-7K3M",
      saveEnquiry,
      providerId: "whatsapp",
      getAccount: async () => ({ id: "user-1", email: "r@example.com" }),
    });
    expect(saveEnquiry).toHaveBeenCalledWith({
      ref: "ENQ-7K3M",
      provider: "whatsapp",
      occasion: "engagement",
      eventDate: "2027-01-20",
      pieces: "100-200",
      budget: "unsure",
      packaging: "box",
      extras: [],
      theme: "",
      customerName: "Rahul",
      town: "Kochi",
      pincode: "682001",
      note: "Mostly family.",
      userId: "user-1",
    } satisfies NewEnquiry);
  });

  it("tries a new ref when one is taken", async () => {
    const refs = ["ENQ-AAAA", "ENQ-BBBB"];
    const saveEnquiry = vi
      .fn<(e: NewEnquiry) => Promise<SaveEnquiryResult>>()
      .mockResolvedValueOnce({ status: "duplicateRef" })
      .mockResolvedValueOnce({ status: "saved", id: "x" });
    const result = await prepareEnquiry(form, {
      now,
      createRef: () => refs.shift() ?? "ENQ-ZZZZ",
      saveEnquiry,
    });
    expect(result.ok && result.draft.ref).toBe("ENQ-BBBB");
  });

  it("goes ahead when saving fails, or the account can't be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await prepareEnquiry(form, {
      now,
      saveEnquiry: async () => ({ status: "failed" }),
      getAccount: async () => {
        throw new Error("cookies");
      },
    });
    expect(result.ok).toBe(true);
  });
});
