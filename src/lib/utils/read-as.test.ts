import { describe, expect, it } from "vitest";
import { readAs } from "./read-as";

describe("readAs", () => {
  const upper = readAs(
    (value) => (value ? value.toUpperCase() : null),
    "Empty",
  );

  it("gives the stored form", () => {
    expect(upper.parse("ab")).toBe("AB");
  });

  it("reports the message when it can't be read", () => {
    const result = upper.safeParse("");
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Empty");
  });

  it("refuses anything that isn't a string", () => {
    expect(upper.safeParse(3).success).toBe(false);
  });
});
