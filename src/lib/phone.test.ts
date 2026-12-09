import { describe, expect, it } from "vitest";
import { formatPhone, normalisePhone } from "./phone";

describe("normalisePhone", () => {
  it.each([
    "9812345678",
    "98123 45678",
    "98123-45678",
    "09812345678",
    "919812345678",
    "91 98123 45678",
    "+91 98123 45678",
    "+91-98123-45678",
    "0091 9812345678",
    "  +91 (98123) 45678 ",
  ])("reads %j as an Indian mobile", (input) => {
    expect(normalisePhone(input)).toBe("919812345678");
  });

  it("keeps numbers from abroad with their country code", () => {
    expect(normalisePhone("+971 50 123 4567")).toBe("971501234567");
    expect(normalisePhone("00971501234567")).toBe("971501234567");
    expect(normalisePhone("+1 (415) 555-0134")).toBe("14155550134");
  });

  it.each([
    "",
    "12345",
    // Indian numbers that aren't mobiles.
    "1234567890",
    "+91 12345 67890",
    "0484 2345678",
    // Too long, or letters.
    "98123456789",
    "+1234567890123456",
    "98123 4567a",
    "98+12345678",
  ])("refuses %j", (input) => {
    expect(normalisePhone(input)).toBeNull();
  });
});

describe("formatPhone", () => {
  it("groups Indian mobiles the way they are read", () => {
    expect(formatPhone("919812345678")).toBe("+91 98123 45678");
  });

  it("shows other numbers whole, with a plus", () => {
    expect(formatPhone("971501234567")).toBe("+971501234567");
  });

  it("reads back as the same number", () => {
    for (const stored of ["919812345678", "971501234567"]) {
      expect(normalisePhone(formatPhone(stored))).toBe(stored);
    }
  });
});
