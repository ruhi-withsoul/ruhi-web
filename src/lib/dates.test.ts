import { describe, expect, it } from "vitest";
import {
  addDays,
  formatLongDate,
  formatShortDate,
  isIsoDate,
  todayInKolkata,
} from "./dates";

describe("todayInKolkata", () => {
  it("is the date in India, not in UTC", () => {
    // 18:29 UTC is 23:59 IST: still the 2nd.
    expect(todayInKolkata(new Date("2026-12-02T18:29:00Z"))).toBe("2026-12-02");
    // 18:30 UTC is midnight IST: already the 3rd.
    expect(todayInKolkata(new Date("2026-12-02T18:30:00Z"))).toBe("2026-12-03");
    // Early morning UTC is the same day in India.
    expect(todayInKolkata(new Date("2026-12-02T00:10:00Z"))).toBe("2026-12-02");
  });

  it("crosses the year in India first", () => {
    expect(todayInKolkata(new Date("2026-12-31T19:00:00Z"))).toBe("2027-01-01");
  });
});

describe("addDays", () => {
  it("adds calendar days across months, years and leap days", () => {
    expect(addDays("2026-12-02", 3)).toBe("2026-12-05");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01");
    expect(addDays("2026-12-05", -5)).toBe("2026-11-30");
  });

  it("refuses anything that isn't a date", () => {
    expect(() => addDays("5 Dec", 1)).toThrow(RangeError);
  });
});

describe("isIsoDate", () => {
  it.each([
    ["2026-12-05", true],
    ["2028-02-29", true],
    ["2027-02-29", false],
    ["2026-13-01", false],
    ["2026-12-5", false],
    ["", false],
  ])("%s → %s", (value, expected) => {
    expect(isIsoDate(value)).toBe(expected);
  });
});

describe("formatting", () => {
  it("short: d MMM", () => {
    expect(formatShortDate("2026-12-05")).toBe("5 Dec");
    expect(formatShortDate("2027-09-10")).toBe("10 Sep");
  });
  it("long: d MMM yyyy", () => {
    expect(formatLongDate("2026-12-05")).toBe("5 Dec 2026");
  });
});
