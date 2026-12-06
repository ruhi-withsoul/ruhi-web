import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  daysBetween,
  formatDay,
  formatLongDate,
  formatMonth,
  formatShortDateTime,
  formatShortDate,
  isIsoDate,
  monthWeeks,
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

describe("calendar", () => {
  it("adds months, staying within a shorter one", () => {
    expect(addMonths("2026-12-05", 1)).toBe("2027-01-05");
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2027-03-31", -1)).toBe("2027-02-28");
  });

  it("lays a month out in weeks from Sunday", () => {
    const weeks = monthWeeks("2026-12-05"); // 1 Dec 2026 is a Tuesday
    expect(weeks[0]).toEqual([
      null,
      null,
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
    ]);
    expect(weeks.at(-1)?.filter(Boolean).at(-1)).toBe("2026-12-31");
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });

  it("names months and days", () => {
    expect(formatMonth("2026-12-05")).toBe("December 2026");
    expect(formatDay("2026-12-05")).toBe("Saturday, 5 December 2026");
  });
});

describe("daysBetween", () => {
  it("counts calendar days either way, across months", () => {
    expect(daysBetween("2026-12-01", "2026-12-03")).toBe(2);
    expect(daysBetween("2026-12-03", "2026-12-01")).toBe(-2);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
    expect(daysBetween("2026-12-05", "2026-12-05")).toBe(0);
  });
});

describe("formatShortDateTime", () => {
  it("shows India's date and clock", () => {
    // 10:35 UTC is 4:05 pm IST.
    expect(formatShortDateTime(new Date("2026-12-06T10:35:00Z"))).toBe(
      "6 Dec, 4:05 pm",
    );
    // 19:00 UTC on the 6th is already 12:30 am on the 7th in India.
    expect(formatShortDateTime(new Date("2026-12-06T19:00:00Z"))).toBe(
      "7 Dec, 12:30 am",
    );
  });
});
