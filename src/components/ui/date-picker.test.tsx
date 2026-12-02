// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatePicker } from "./date-picker";

afterEach(cleanup);

function setup() {
  const onChange = vi.fn();
  function Harness() {
    const [value, setValue] = useState("");
    return (
      <>
        <span id="label">Needed by</span>
        <DatePicker
          id="date"
          labelId="label"
          value={value}
          min="2026-12-05"
          max="2027-12-02"
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
        />
      </>
    );
  }
  render(<Harness />);
  return { onChange, user: userEvent.setup() };
}

const field = () => screen.getByRole("combobox", { name: "Needed by" });
const focused = () => document.activeElement?.getAttribute("aria-label");

describe("DatePicker", () => {
  it("opens on the first possible day and chooses with Enter", async () => {
    const { onChange, user } = setup();
    expect(field().textContent).toBe("Choose a date");
    await user.click(field());
    expect(focused()).toBe("Saturday, 5 December 2026");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("2026-12-12");
    expect(field().textContent).toBe("12 Dec 2026");
    expect(document.activeElement).toBe(field());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("moves by week and month, and not before the first day", async () => {
    const { user } = setup();
    await user.click(field());
    await user.keyboard("{ArrowLeft}");
    expect(focused()).toBe("Saturday, 5 December 2026");
    await user.keyboard("{PageDown}");
    expect(focused()).toBe("Tuesday, 5 January 2027");
    await user.keyboard("{Home}");
    expect(focused()).toBe("Sunday, 3 January 2027");
  });

  it("won't choose a day out of range, and closes on Esc", async () => {
    const { onChange, user } = setup();
    await user.click(field());
    await user.click(
      screen.getByRole("button", { name: "Friday, 4 December 2026" }),
    );
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(field());
  });

  it("changes month with the buttons", async () => {
    const { onChange, user } = setup();
    await user.click(field());
    await user.click(screen.getByRole("button", { name: "Next month" }));
    await user.click(
      screen.getByRole("button", { name: "Friday, 15 January 2027" }),
    );
    expect(onChange).toHaveBeenCalledExactlyOnceWith("2027-01-15");
  });
});
