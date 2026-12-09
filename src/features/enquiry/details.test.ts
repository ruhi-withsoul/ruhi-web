import { describe, expect, it } from "vitest";
import {
  EMPTY_ENQUIRY,
  MESSAGES,
  checkEnquiry,
  errorsForStep,
  firstStepWithErrors,
  isSoon,
  type EnquiryForm,
} from "./details";

const TODAY = "2026-12-09";

const filled: EnquiryForm = {
  occasion: "wedding",
  eventDate: "2027-02-14",
  dateNotFixed: false,
  pieces: "200-350",
  budget: "100-200",
  packaging: "pouch",
  extras: ["venue", "tags"],
  theme: "  Ivory and gold ",
  name: " Anjali Menon ",
  town: "Thrissur",
  pincode: "680001",
  note: "",
};

describe("checkEnquiry", () => {
  it("accepts a complete enquiry and tidies it", () => {
    const result = checkEnquiry(filled, TODAY);
    expect(result).toEqual({
      ok: true,
      enquiry: {
        occasion: "wedding",
        eventDate: "2027-02-14",
        pieces: "200-350",
        budget: "100-200",
        packaging: "pouch",
        // In the form's order, whatever order they were ticked in.
        extras: ["tags", "venue"],
        theme: "Ivory and gold",
        name: "Anjali Menon",
        town: "Thrissur",
        pincode: "680001",
        note: "",
      },
    });
  });

  it("keeps no date when it isn't fixed", () => {
    const result = checkEnquiry(
      { ...filled, eventDate: "", dateNotFixed: true },
      TODAY,
    );
    expect(result.ok && result.enquiry.eventDate).toBeNull();
  });

  it("names every missing choice", () => {
    const result = checkEnquiry(EMPTY_ENQUIRY, TODAY);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors).toMatchObject({
      occasion: MESSAGES.occasion,
      eventDate: MESSAGES.eventDate,
      pieces: MESSAGES.pieces,
      budget: MESSAGES.budget,
      packaging: MESSAGES.packaging,
      name: MESSAGES.name,
      town: MESSAGES.town,
      pincode: MESSAGES.pincode,
    });
    expect(result.errors.theme).toBeUndefined();
    expect(result.errors.note).toBeUndefined();
  });

  it("wants a date from tomorrow, within two years", () => {
    const at = (eventDate: string) => {
      const result = checkEnquiry({ ...filled, eventDate }, TODAY);
      return result.ok ? null : result.errors.eventDate;
    };
    expect(at(TODAY)).toBe(MESSAGES.tooSoon);
    expect(at("2026-12-10")).toBeNull();
    expect(at("2028-12-08")).toBeNull();
    expect(at("2028-12-10")).toBe(MESSAGES.tooLate);
    expect(at("2027-02-30")).toBe(MESSAGES.eventDate);
  });

  it("refuses values the form never offers", () => {
    const result = checkEnquiry(
      { ...filled, pieces: "10", extras: ["fireworks"] },
      TODAY,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors)).toContain("pieces");
  });

  it("refuses something that isn't an enquiry at all", () => {
    expect(checkEnquiry(null, TODAY).ok).toBe(false);
    expect(checkEnquiry("wedding", TODAY).ok).toBe(false);
  });
});

describe("steps", () => {
  const errors = { pieces: "a", name: "b" };

  it("keeps a step's own errors", () => {
    expect(errorsForStep(errors, 1)).toEqual({ pieces: "a" });
    expect(errorsForStep(errors, 0)).toEqual({});
  });

  it("finds the first step with a problem", () => {
    expect(firstStepWithErrors(errors)).toBe(1);
    expect(firstStepWithErrors({})).toBeNull();
  });
});

describe("isSoon", () => {
  it("is true within three weeks", () => {
    expect(isSoon("2026-12-20", TODAY)).toBe(true);
    expect(isSoon("2026-12-29", TODAY)).toBe(true);
    expect(isSoon("2026-12-30", TODAY)).toBe(false);
    expect(isSoon("", TODAY)).toBe(false);
  });
});
