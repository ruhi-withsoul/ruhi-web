import { describe, expect, it } from "vitest";
import { routes } from "./routes";

describe("routes", () => {
  it("serves the home page at /", () => {
    expect(routes.page("home")).toBe("/");
    expect(routes.page("our-story")).toBe("/our-story");
  });

  it("builds nested category paths", () => {
    expect(routes.category(["gifting", "gift-boxes"])).toBe(
      "/shop/gifting/gift-boxes",
    );
  });

  it("builds product and collection paths", () => {
    expect(routes.product("cashew-pouch")).toBe("/products/cashew-pouch");
    expect(routes.collection("thank-you")).toBe("/collections/thank-you");
  });
});
