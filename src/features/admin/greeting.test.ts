import { describe, expect, it } from "vitest";
import { deskDate, greeting } from "./greeting";

describe("greeting", () => {
  it("follows India's clock, not the server's", () => {
    // 02:00 UTC is 7:30 am IST.
    expect(greeting(new Date("2026-12-06T02:00:00Z"))).toBe("Good morning");
    // 08:00 UTC is 1:30 pm IST.
    expect(greeting(new Date("2026-12-06T08:00:00Z"))).toBe("Good afternoon");
    // 18:00 UTC is 11:30 pm IST.
    expect(greeting(new Date("2026-12-06T18:00:00Z"))).toBe("Good evening");
  });
});

describe("deskDate", () => {
  it("names India's day, even late in the UTC evening", () => {
    // 20:00 UTC on 8 Dec is 1:30 am IST on 9 Dec.
    expect(deskDate(new Date("2026-12-08T20:00:00Z"))).toBe(
      "Wednesday, 9 December",
    );
  });
});
