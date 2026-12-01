import { describe, expect, it } from "vitest";
import { globalsCss } from "@/test/globals-css";
import { FONT_SIZES, cn } from "./cn";

describe("cn", () => {
  it("joins truthy class names and drops falsy ones", () => {
    expect(cn("a", false, undefined, null, "b", { c: true, d: false })).toBe(
      "a b c",
    );
  });

  it("lets later Tailwind classes override conflicting earlier ones", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("keeps a brand font size next to a text colour", () => {
    expect(cn("text-label text-(--accent-text)")).toBe(
      "text-label text-(--accent-text)",
    );
    expect(cn("text-h3 text-maroon", "text-h4")).toBe("text-maroon text-h4");
  });

  it("knows every font size in globals.css", () => {
    const sizes = [...globalsCss.matchAll(/--text-([a-z0-9]+):/g)].map(
      (m) => m[1],
    );
    expect([...FONT_SIZES].sort()).toEqual(sizes.sort());
  });
});
