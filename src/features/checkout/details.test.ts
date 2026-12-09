import { describe, expect, it } from "vitest";
import {
  EMPTY_DETAILS,
  MESSAGES,
  NOTE_MAX,
  checkDetails,
  checkSavedDetails,
  dateProblem,
  fillEmpty,
  isOutsideKerala,
} from "./details";

const dates = { today: "2026-12-02", earliestDate: "2026-12-05" };
const valid = {
  name: "  Anjali Menon ",
  phone: "98123 45678",
  town: " Kochi ",
  pincode: "682001",
  neededBy: "2026-12-05",
  note: "",
};

describe("isOutsideKerala (gentle warning, never blocks)", () => {
  it.each([
    ["682001", false],
    ["680001", false],
    ["670001", false],
    ["695001", false],
    ["560001", true],
    ["600001", true],
    ["700001", true],
    // Incomplete or not a pincode: no warning yet.
    ["5600", false],
    ["", false],
    ["abcdef", false],
  ])("%s → %s", (pin, warn) => {
    expect(isOutsideKerala(pin)).toBe(warn);
  });
});

describe("checkDetails", () => {
  it("accepts valid details and trims them", () => {
    const result = checkDetails(valid, dates);
    expect(result).toEqual({
      ok: true,
      details: {
        ...valid,
        name: "Anjali Menon",
        phone: "919812345678",
        town: "Kochi",
      },
    });
  });

  it("keeps the phone in one form, however it was typed", () => {
    for (const phone of ["+91 98123-45678", "09812345678"]) {
      const result = checkDetails({ ...valid, phone }, dates);
      expect(result.ok && result.details.phone).toBe("919812345678");
    }
    const abroad = checkDetails({ ...valid, phone: "+971 50 123 4567" }, dates);
    expect(abroad.ok && abroad.details.phone).toBe("971501234567");
  });

  it("accepts a pincode outside Kerala (warn, don't block)", () => {
    expect(checkDetails({ ...valid, pincode: "560001" }, dates).ok).toBe(true);
  });

  it("names every problem, one message per field", () => {
    const result = checkDetails(
      {
        name: " ",
        phone: "12345",
        town: "",
        pincode: "68200",
        neededBy: "",
        note: "x".repeat(NOTE_MAX + 1),
      },
      dates,
    );
    expect(result).toEqual({
      ok: false,
      errors: {
        name: MESSAGES.name,
        phone: MESSAGES.phone,
        town: MESSAGES.town,
        pincode: MESSAGES.pincode,
        neededBy: MESSAGES.neededBy,
        note: MESSAGES.note,
      },
    });
  });

  it("takes any town in Kerala, as they write it", () => {
    const result = checkDetails({ ...valid, town: "Kottayam" }, dates);
    expect(result.ok && result.details.town).toBe("Kottayam");
  });

  it("refuses a date before the earliest", () => {
    expect(checkDetails({ ...valid, neededBy: "2026-12-04" }, dates)).toEqual({
      ok: false,
      errors: {
        neededBy: "The earliest we can have it ready is 5 Dec.",
      },
    });
  });

  it("refuses garbage input without throwing", () => {
    expect(checkDetails(null, dates).ok).toBe(false);
    expect(checkDetails("x", dates).ok).toBe(false);
  });
});

describe("dateProblem", () => {
  it("allows the earliest date up to a year ahead", () => {
    expect(dateProblem("2026-12-05", "2026-12-05", "2026-12-02")).toBeNull();
    expect(dateProblem("2027-12-02", "2026-12-05", "2026-12-02")).toBeNull();
    expect(dateProblem("2027-12-03", "2026-12-05", "2026-12-02")).toBe(
      MESSAGES.tooLate,
    );
    expect(dateProblem("2026-02-30", "2026-12-05", "2026-12-02")).toBe(
      MESSAGES.neededBy,
    );
  });
});

describe("checkSavedDetails", () => {
  it("accepts name, phone, town and pincode, trimmed", () => {
    expect(
      checkSavedDetails({
        name: " Anjali ",
        phone: "+91 98123 45678",
        town: "Kochi",
        pincode: "682001",
      }),
    ).toEqual({
      ok: true,
      details: {
        name: "Anjali",
        phone: "919812345678",
        town: "Kochi",
        pincode: "682001",
      },
    });
  });

  it("uses the checkout form's messages", () => {
    expect(
      checkSavedDetails({ name: "", phone: "", town: "Kochi", pincode: "12" }),
    ).toEqual({
      ok: false,
      errors: {
        name: MESSAGES.name,
        phone: MESSAGES.phone,
        pincode: MESSAGES.pincode,
      },
    });
  });
});

describe("fillEmpty", () => {
  const empty = { ...EMPTY_DETAILS };

  it("fills empty fields from saved details, the phone grouped to read", () => {
    expect(
      fillEmpty(empty, {
        name: "Anjali",
        phone: "919812345678",
        town: "Kochi",
        pincode: "682001",
      }),
    ).toEqual({
      ...empty,
      name: "Anjali",
      phone: "+91 98123 45678",
      town: "Kochi",
      pincode: "682001",
    });
  });

  it("never overwrites what was typed, and leaves date and note alone", () => {
    const typed = { ...empty, name: "Rahul", neededBy: "2026-12-20" };
    expect(fillEmpty(typed, { name: "Anjali", town: "" })).toEqual(typed);
  });
});
