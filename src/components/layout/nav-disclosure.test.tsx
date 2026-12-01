// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NavDisclosure } from "./nav-disclosure";

vi.mock("next/navigation", () => ({ usePathname: () => "/shop/gifting" }));

afterEach(cleanup);

const item = {
  label: "Shop",
  href: "/shop",
  external: false,
  children: [
    { label: "Gifting", href: "/shop/gifting", external: false },
    { label: "Clothing", href: "/shop/clothing", external: false },
  ],
};

const toggle = () => screen.getByRole("button", { name: "Shop categories" });

describe("NavDisclosure", () => {
  it("keeps Shop a link and toggles the list with a button", async () => {
    const user = userEvent.setup();
    render(<NavDisclosure item={item} />);
    expect(screen.getByRole("link", { name: "Shop" })).toBeTruthy();
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "Gifting" })).toBeNull();

    await user.click(toggle());
    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    expect(
      screen
        .getByRole("link", { name: "Gifting" })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("closes on Escape and returns focus to the button", async () => {
    const user = userEvent.setup();
    render(<NavDisclosure item={item} />);
    await user.click(toggle());
    await user.tab(); // into the list
    expect(document.activeElement?.textContent).toBe("Gifting");
    await user.keyboard("{Escape}");
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle());
  });

  it("closes when focus leaves it", async () => {
    const user = userEvent.setup();
    render(
      <>
        <NavDisclosure item={item} />
        <button type="button">Elsewhere</button>
      </>,
    );
    await user.click(toggle());
    await user.tab(); // Gifting
    await user.tab(); // Clothing
    await user.tab(); // Elsewhere
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
  });
});
