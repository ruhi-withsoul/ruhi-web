import { describe, expect, it } from "vitest";
import { normaliseRef, parseFilter, parseSearch } from "./search";

describe("parseFilter", () => {
  it("takes a known tab and defaults the rest to open", () => {
    expect(parseFilter("delivered")).toBe("delivered");
    expect(parseFilter("all")).toBe("all");
    expect(parseFilter("everything")).toBe("open");
    expect(parseFilter(undefined)).toBe("open");
    expect(parseFilter(["new"])).toBe("open");
  });
});

describe("normaliseRef", () => {
  it.each(["RUHI-7K3M", "ruhi-7k3m", " ruhi 7k3m ", "RUHI7K3M", "7k3m"])(
    "reads %j as RUHI-7K3M",
    (value) => expect(normaliseRef(value)).toBe("RUHI-7K3M"),
  );

  it.each(["RUHI-7K3", "RUHI-7K3MX", "RUHI-0K3M", "RUHI-IK3M", ""])(
    "refuses %j",
    (value) => expect(normaliseRef(value)).toBeNull(),
  );
});

describe("parseSearch", () => {
  it("finds a full ref exactly", () => {
    expect(parseSearch("ruhi-7k3m")).toEqual({ ref: "RUHI-7K3M" });
    expect(parseSearch(" RUHI 7K3M")).toEqual({ ref: "RUHI-7K3M" });
  });

  it("treats anything else as words", () => {
    expect(parseSearch("Anjali")).toEqual({ text: "Anjali" });
    // A bare code could be a name; the word search still matches refs.
    expect(parseSearch("Anna")).toEqual({ text: "Anna" });
    expect(parseSearch("RUHI-7K")).toEqual({ text: "RUHI-7K" });
  });

  it("is null when blank or not text", () => {
    expect(parseSearch("   ")).toBeNull();
    expect(parseSearch(undefined)).toBeNull();
    expect(parseSearch(["a"])).toBeNull();
  });
});
