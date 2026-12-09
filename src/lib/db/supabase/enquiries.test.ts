import { afterEach, describe, expect, it, vi } from "vitest";
import type { NewEnquiry } from "../types";
import { saveEnquiryWith, toEnquiryRow } from "./enquiries";

const enquiry: NewEnquiry = {
  ref: "ENQ-7K3M",
  provider: "whatsapp",
  occasion: "wedding",
  eventDate: "2027-02-14",
  pieces: "200-350",
  budget: "100-200",
  packaging: "pouch",
  extras: ["tags", "venue"],
  theme: "Ivory and gold",
  customerName: "Anjali Menon",
  town: "Thrissur",
  pincode: "680001",
  note: "",
  userId: null,
};

const ID = "6f1c2c1e-8a4b-4d4f-9a51-2f1e0f3b7c11";

/** A client whose insert(...).select(...).single() resolves with `result`. */
function clientReturning(result: { data: unknown; error: unknown }) {
  const single = vi.fn(async () => result);
  const select = vi.fn(() => ({ single }));
  const insert = vi.fn(() => ({ select }));
  const from = vi.fn(() => ({ insert }));
  return { client: { from } as never, from, insert };
}

afterEach(() => vi.restoreAllMocks());

describe("toEnquiryRow", () => {
  it("maps the enquiry to the table's columns", () => {
    expect(toEnquiryRow(enquiry)).toEqual({
      ref: "ENQ-7K3M",
      provider: "whatsapp",
      occasion: "wedding",
      event_date: "2027-02-14",
      pieces: "200-350",
      budget: "100-200",
      packaging: "pouch",
      extras: ["tags", "venue"],
      theme: "Ivory and gold",
      customer_name: "Anjali Menon",
      town: "Thrissur",
      pincode: "680001",
      note: "",
      user_id: null,
    });
  });

  it("keeps an unfixed date as null", () => {
    expect(toEnquiryRow({ ...enquiry, eventDate: null }).event_date).toBe(null);
  });
});

describe("saveEnquiryWith", () => {
  it("inserts into enquiries and returns the new id", async () => {
    const fake = clientReturning({ data: { id: ID }, error: null });
    await expect(saveEnquiryWith(fake.client, enquiry)).resolves.toEqual({
      status: "saved",
      id: ID,
    });
    expect(fake.from).toHaveBeenCalledWith("enquiries");
    expect(fake.insert).toHaveBeenCalledWith(toEnquiryRow(enquiry));
  });

  it("reports a taken ref, so the caller can make a new one", async () => {
    const fake = clientReturning({
      data: null,
      error: { code: "23505", message: "duplicate key" },
    });
    await expect(saveEnquiryWith(fake.client, enquiry)).resolves.toEqual({
      status: "duplicateRef",
    });
  });

  it("fails quietly, without logging the customer's details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const fake = clientReturning({
      data: null,
      error: { code: "23514", message: "check violation", details: "Anjali" },
    });
    await expect(saveEnquiryWith(fake.client, enquiry)).resolves.toEqual({
      status: "failed",
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain("Anjali");
  });

  it("fails when no id comes back", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fake = clientReturning({ data: {}, error: null });
    await expect(saveEnquiryWith(fake.client, enquiry)).resolves.toEqual({
      status: "failed",
    });
  });
});
