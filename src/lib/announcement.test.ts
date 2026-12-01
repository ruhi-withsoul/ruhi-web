import { describe, expect, it } from "vitest";
import { dismissalKey, hashText } from "./announcement";

describe("announcement dismissal key", () => {
  it("is stable for the same text", () => {
    const text = "Diwali orders close on 25 October.";
    expect(hashText(text)).toBe(hashText(text));
    expect(hashText(text)).toMatch(/^[0-9a-f]{8}$/);
  });

  it("changes when the text changes", () => {
    expect(dismissalKey("Orders close on 25 October.")).not.toBe(
      dismissalKey("Orders close on 26 October."),
    );
  });

  it("ignores surrounding whitespace", () => {
    expect(dismissalKey("  Thank you.\n")).toBe(dismissalKey("Thank you."));
  });

  it("handles ₹ and emoji", () => {
    expect(hashText("Free delivery over ₹1,500 🌸")).not.toBe(
      hashText("Free delivery over ₹1,500"),
    );
  });

  it("is namespaced", () => {
    expect(dismissalKey("Hello")).toMatch(
      /^ruhi:announcement-dismissed:[0-9a-f]{8}$/,
    );
  });
});
