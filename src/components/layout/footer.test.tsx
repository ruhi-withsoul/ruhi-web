// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { buildFooterGroups } from "@/lib/site";
import { Footer } from "./footer";

afterEach(cleanup);

const site = {
  tagline: "Crafted with Soul",
  deliveryNote: "We deliver across Kochi and Thrissur.",
  instagramUrl: null,
  whatsappUrl: "https://wa.me/919812345678",
  footerGroups: buildFooterGroups([
    {
      title: "Shop",
      links: [
        {
          label: "Gift Boxes",
          target: { kind: "category", path: ["gifting", "gift-boxes"] },
        },
      ],
    },
    { title: "Help", links: [] },
  ]),
};

describe("Footer", () => {
  it("shows groups with links and hides empty ones", () => {
    render(<Footer site={site} year={2026} />);
    expect(screen.getByRole("heading", { name: "Shop" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Help" })).toBeNull();
    expect(
      screen.getByRole("link", { name: "Gift Boxes" }).getAttribute("href"),
    ).toBe("/shop/gifting/gift-boxes");
  });

  it("shows no link columns at all when every group is empty", () => {
    render(<Footer site={{ ...site, footerGroups: [] }} year={2026} />);
    expect(screen.queryAllByRole("heading")).toHaveLength(0);
  });

  it("links WhatsApp, and Instagram only when set", () => {
    const { rerender } = render(<Footer site={site} year={2026} />);
    const footer = screen.getByRole("contentinfo");
    expect(
      within(footer).queryByRole("link", { name: "Instagram" }),
    ).toBeNull();
    expect(
      within(footer)
        .getByRole("link", { name: "WhatsApp" })
        .getAttribute("href"),
    ).toBe("https://wa.me/919812345678");

    rerender(
      <Footer
        site={{ ...site, instagramUrl: "https://instagram.com/ruhi" }}
        year={2026}
      />,
    );
    const instagram = within(footer).getByRole("link", { name: "Instagram" });
    expect(instagram.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("names the logo with the tagline and signs off with the year", () => {
    render(<Footer site={site} year={2026} />);
    expect(screen.getByAltText("Ruhi — Crafted with Soul")).toBeTruthy();
    expect(screen.getByText("© 2026 Ruhi. Crafted with Soul.")).toBeTruthy();
  });
});
