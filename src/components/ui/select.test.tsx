// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Select } from "./select";

afterEach(cleanup);

const OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
];

function setup() {
  const onChange = vi.fn();
  function Harness() {
    const [value, setValue] = useState("featured");
    return (
      <>
        <Select
          label="Sort by"
          options={OPTIONS}
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
        />
        <button type="button">Elsewhere</button>
      </>
    );
  }
  render(<Harness />);
  return { onChange, user: userEvent.setup() };
}

const combobox = () => screen.getByRole("combobox", { name: "Sort by" });
const isOpen = () => combobox().getAttribute("aria-expanded") === "true";
const activeText = () =>
  document.getElementById(
    combobox().getAttribute("aria-activedescendant") ?? "",
  )?.textContent;

describe("Select", () => {
  it("shows the chosen option, and picks another by pointer", async () => {
    const { onChange, user } = setup();
    expect(combobox().textContent).toBe("Featured");
    expect(screen.queryByRole("listbox")).toBeNull();

    await user.click(combobox());
    expect(
      screen.getByRole("option", { name: "Featured", selected: true }),
    ).toBeTruthy();
    await user.click(screen.getByRole("option", { name: "Newest" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("newest");
    expect(combobox().textContent).toBe("Newest");
    expect(isOpen()).toBe(false);
  });

  it("works from the keyboard, with focus on the button throughout", async () => {
    const { onChange, user } = setup();
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(isOpen()).toBe(true);
    expect(activeText()).toBe("Featured");
    await user.keyboard("{End}{ArrowDown}");
    expect(activeText()).toBe("Price: high to low");
    await user.keyboard("{ArrowUp}{Enter}");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("low");
    expect(document.activeElement).toBe(combobox());
  });

  it("finds options by typing", async () => {
    const { user } = setup();
    await user.tab();
    await user.keyboard("price: h");
    expect(activeText()).toBe("Price: high to low");
  });

  it("closes without choosing on Esc, Tab and a press outside", async () => {
    const { onChange, user } = setup();
    await user.click(combobox());
    await user.keyboard("{ArrowDown}{Escape}");
    expect(isOpen()).toBe(false);

    await user.keyboard("{Enter}");
    await user.tab();
    expect(isOpen()).toBe(false);

    await user.click(combobox());
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(isOpen()).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });
});
