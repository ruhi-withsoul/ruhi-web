import { describe, expect, it } from "vitest";
import type { CategoryNode, Link } from "@/lib/cms";
import { buildFooterGroups, buildNav } from "./site";

const category = (slug: string, name: string): CategoryNode => ({
  id: slug,
  name,
  slug,
  path: [slug],
  parent: null,
  description: null,
  image: null,
  order: 0,
  updatedAt: null,
  children: [],
});

const nav: Link[] = [
  { label: "Shop", target: { kind: "url", url: "/shop" } },
  { label: "Collections", target: { kind: "url", url: "/collections" } },
  { label: "Our Story", target: { kind: "page", slug: "our-story" } },
];

describe("buildNav", () => {
  it("resolves every link", () => {
    expect(buildNav(nav, []).map(({ label, href }) => [label, href])).toEqual([
      ["Shop", "/shop"],
      ["Collections", "/collections"],
      ["Our Story", "/our-story"],
    ]);
  });

  it("keeps Shop a plain link while there is one top-level category", () => {
    const items = buildNav(nav, [category("gifting", "Gifting")]);
    expect(items.every((item) => item.children.length === 0)).toBe(true);
  });

  it("gives Shop the top-level categories once there are two or more", () => {
    const items = buildNav(nav, [
      category("gifting", "Gifting"),
      category("clothing", "Clothing"),
    ]);
    expect(items[0]?.children).toEqual([
      { label: "Gifting", href: "/shop/gifting", external: false },
      { label: "Clothing", href: "/shop/clothing", external: false },
    ]);
    expect(items.slice(1).every((item) => item.children.length === 0)).toBe(
      true,
    );
  });

  it("finds Shop by where it links, not by its label", () => {
    const items = buildNav(
      [{ label: "Everything", target: { kind: "url", url: "/shop" } }],
      [category("a", "A"), category("b", "B")],
    );
    expect(items[0]?.children).toHaveLength(2);
  });
});

describe("buildFooterGroups", () => {
  it("leaves out groups with no links and resolves the rest", () => {
    expect(
      buildFooterGroups([
        {
          title: "Ruhi",
          links: [
            { label: "Contact", target: { kind: "page", slug: "contact" } },
          ],
        },
        { title: "Help", links: [] },
      ]),
    ).toEqual([
      {
        title: "Ruhi",
        links: [{ label: "Contact", href: "/contact", external: false }],
      },
    ]);
  });
});
