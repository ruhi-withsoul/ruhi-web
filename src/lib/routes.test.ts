import { describe, expect, it } from "vitest";
import {
  hrefFor,
  opensInNewTab,
  resolveLink,
  routes,
  safeNextPath,
} from "./routes";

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

describe("hrefFor", () => {
  it("links every kind of entity", () => {
    expect(hrefFor({ kind: "page", slug: "home" })).toBe("/");
    expect(hrefFor({ kind: "page", slug: "contact" })).toBe("/contact");
    expect(hrefFor({ kind: "category", path: ["gifting"] })).toBe(
      "/shop/gifting",
    );
    expect(
      hrefFor({ kind: "category", path: ["clothing", "women", "sarees"] }),
    ).toBe("/shop/clothing/women/sarees");
    expect(hrefFor({ kind: "collection", slug: "thank-you" })).toBe(
      "/collections/thank-you",
    );
    expect(hrefFor({ kind: "product", slug: "the-ruhi-box" })).toBe(
      "/products/the-ruhi-box",
    );
  });
});

describe("resolveLink", () => {
  it("resolves internal targets through hrefFor", () => {
    expect(
      resolveLink({
        label: "Our Story",
        target: { kind: "page", slug: "our-story" },
      }),
    ).toEqual({ label: "Our Story", href: "/our-story", external: false });
    expect(
      resolveLink({
        label: "Gift Boxes",
        target: { kind: "category", path: ["gifting", "gift-boxes"] },
      }),
    ).toEqual({
      label: "Gift Boxes",
      href: "/shop/gifting/gift-boxes",
      external: false,
    });
  });

  it("keeps site paths typed as URLs internal", () => {
    expect(
      resolveLink({ label: "Shop", target: { kind: "url", url: "/shop" } }),
    ).toEqual({ label: "Shop", href: "/shop", external: false });
  });

  it("marks off-site URLs external", () => {
    for (const url of [
      "https://instagram.com/ruhi",
      "mailto:hello@example.com",
      "tel:+919812345678",
    ]) {
      expect(
        resolveLink({ label: "Out", target: { kind: "url", url } }).external,
      ).toBe(true);
    }
  });
});

describe("opensInNewTab", () => {
  it("is true only for web addresses", () => {
    expect(opensInNewTab("https://instagram.com/ruhi")).toBe(true);
    expect(opensInNewTab("mailto:hello@example.com")).toBe(false);
    expect(opensInNewTab("/shop")).toBe(false);
  });
});

describe("safeNextPath", () => {
  it.each(["/account", "/checkout", "/products/the-ruhi-box?x=1#top"])(
    "keeps the site path %j",
    (path) => {
      expect(safeNextPath(path)).toBe(path);
    },
  );

  it.each([
    null,
    undefined,
    "",
    "account",
    "https://evil.example/",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "/\t/evil.example",
    "/\n/evil.example",
  ])("sends %j to the account page instead", (value) => {
    expect(safeNextPath(value)).toBe("/account");
  });

  it("round-trips through signInThen", () => {
    const next = new URL(
      routes.signInThen("/checkout?a=1&b=2"),
      "https://x.y",
    ).searchParams.get("next");
    expect(safeNextPath(next)).toBe("/checkout?a=1&b=2");
  });
});

describe("routes.adminView", () => {
  it("leaves out the default tab and empty values", () => {
    expect(routes.adminView({})).toBe("/admin");
    expect(routes.adminView({ status: "open", q: "" })).toBe("/admin");
  });

  it("keeps tab, search and open order, encoded", () => {
    expect(
      routes.adminView({ status: "new", q: "Anjali K", order: "RUHI-7K3M" }),
    ).toBe("/admin?status=new&q=Anjali+K&order=RUHI-7K3M");
  });
});
