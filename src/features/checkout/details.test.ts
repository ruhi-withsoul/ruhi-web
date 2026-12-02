import { describe, expect, it } from "vitest";
import {
  MESSAGES,
  NOTE_MAX,
  checkDetails,
  dateProblem,
  deliveryPlace,
  isOutsideKerala,
} from "./details";

const dates = { today: "2026-12-02", earliestDate: "2026-12-05" };
const valid = {
  name: "  Anjali Menon ",
  city: "Kochi",
  otherCity: "",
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
      details: { ...valid, name: "Anjali Menon" },
    });
  });

  it("accepts a pincode outside Kerala (warn, don't block)", () => {
    expect(checkDetails({ ...valid, pincode: "560001" }, dates).ok).toBe(true);
  });

  it("names every problem, one message per field", () => {
    const result = checkDetails(
      {
        name: " ",
        city: "",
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
        city: MESSAGES.city,
        pincode: MESSAGES.pincode,
        neededBy: MESSAGES.neededBy,
        note: MESSAGES.note,
      },
    });
  });

  it("asks for the town when Elsewhere in Kerala is chosen", () => {
    const result = checkDetails(
      { ...valid, city: "Elsewhere in Kerala", otherCity: " " },
      dates,
    );
    expect(result).toEqual({
      ok: false,
      errors: { otherCity: MESSAGES.otherCity },
    });
    const ok = checkDetails(
      { ...valid, city: "Elsewhere in Kerala", otherCity: "Kottayam" },
      dates,
    );
    expect(ok.ok && deliveryPlace(ok.details)).toBe("Kottayam");
  });

  it("drops a town typed before switching back to Kochi", () => {
    const result = checkDetails({ ...valid, otherCity: "Kottayam" }, dates);
    expect(result.ok && result.details.otherCity).toBe("");
    expect(result.ok && deliveryPlace(result.details)).toBe("Kochi");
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
