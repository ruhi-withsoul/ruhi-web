import { describe, expect, it } from "vitest";
import { navigates } from "./navigates";

const here = "https://ruhi.in/shop?sort=price#top";

describe("navigates", () => {
  it("is true for another page on the site", () => {
    expect(navigates("/products/ishtam-pouch", here)).toBe(true);
    expect(navigates("https://ruhi.in/collections", here)).toBe(true);
  });

  it("is true when only the query changes", () => {
    expect(navigates("/shop?sort=featured", here)).toBe(true);
    expect(navigates("/shop", here)).toBe(true);
  });

  it("is false for the page you are on, or a part of it", () => {
    expect(navigates("/shop?sort=price", here)).toBe(false);
    expect(navigates("#details", here)).toBe(false);
    expect(navigates("/shop?sort=price#details", here)).toBe(false);
  });

  it("is false for other sites and other kinds of link", () => {
    expect(navigates("https://wa.me/919999999999", here)).toBe(false);
    expect(navigates("mailto:hello@ruhi.in", here)).toBe(false);
    expect(navigates("tel:+919999999999", here)).toBe(false);
  });

  it("is false for something that isn't a URL", () => {
    expect(navigates("https://", here)).toBe(false);
  });
});
