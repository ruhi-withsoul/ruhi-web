import { describe, expect, it } from "vitest";
import { absoluteUrl } from "./absolute-url";

describe("absoluteUrl", () => {
  it("joins a path to the site URL", () => {
    expect(absoluteUrl("/shop", "https://ruhi.in")).toBe(
      "https://ruhi.in/shop",
    );
    expect(absoluteUrl("shop", "https://ruhi.in/")).toBe(
      "https://ruhi.in/shop",
    );
  });

  it("uses NEXT_PUBLIC_SITE_URL by default", () => {
    expect(absoluteUrl("/")).toBe("http://localhost:3000/");
  });

  it("leaves absolute URLs alone", () => {
    const image = "https://images.ctfassets.net/s/a/b/box.png";
    expect(absoluteUrl(image, "https://ruhi.in")).toBe(image);
  });
});
