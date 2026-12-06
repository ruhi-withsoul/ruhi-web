import { describe, expect, it } from "vitest";
import { describedBy } from "@/components/ui/field";

describe("describedBy", () => {
  it("lists the hint, the error, then the others that are on", () => {
    expect(
      describedBy("f", { hint: true, error: "Bad", also: ["f-count", false] }),
    ).toBe("f-hint f-error f-count");
  });

  it("is undefined when there is nothing to describe", () => {
    expect(describedBy("f", { also: [false] })).toBeUndefined();
  });
});
