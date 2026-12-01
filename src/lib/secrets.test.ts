import { describe, expect, it } from "vitest";
import { secretsMatch } from "./secrets";

describe("secretsMatch", () => {
  it("matches only the exact secret", () => {
    expect(secretsMatch("s3cret-value", "s3cret-value")).toBe(true);
    expect(secretsMatch("s3cret-valu", "s3cret-value")).toBe(false);
    expect(secretsMatch("", "s3cret-value")).toBe(false);
    expect(secretsMatch(null, "s3cret-value")).toBe(false);
  });
});
