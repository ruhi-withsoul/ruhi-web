// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { QuantityStepper } from "./quantity-stepper";

afterEach(cleanup);

function Harness({ min, initial }: { min: number; initial?: number }) {
  const [value, setValue] = useState(initial ?? min);
  return (
    <>
      <QuantityStepper value={value} onChange={setValue} min={min} />
      <output data-testid="value">{value}</output>
    </>
  );
}

const valueOf = () => Number(screen.getByTestId("value").textContent);
const input = () => screen.getByLabelText("Quantity");
const minus = () => screen.getByRole("button", { name: "Decrease quantity" });
const plus = () => screen.getByRole("button", { name: "Increase quantity" });

describe("QuantityStepper", () => {
  it("starts at the minimum order and won't go below it", async () => {
    const user = userEvent.setup();
    render(<Harness min={25} />);
    expect(input()).toHaveProperty("value", "25");
    expect(minus().getAttribute("aria-disabled")).toBe("true");
    await user.click(minus());
    expect(valueOf()).toBe(25);
    await user.click(plus());
    expect(valueOf()).toBe(26);
    expect(minus().getAttribute("aria-disabled")).toBeNull();
  });

  it("shows the minimum order, tied to the input, only above 1", () => {
    render(<Harness min={25} />);
    const hint = screen.getByText("Minimum order: 25");
    expect(input().getAttribute("aria-describedby")).toBe(hint.id);
    cleanup();
    render(<Harness min={1} />);
    expect(screen.queryByText(/Minimum order/)).toBeNull();
    expect(input().getAttribute("aria-describedby")).toBeNull();
  });

  it("clamps a typed value to the minimum on blur", async () => {
    const user = userEvent.setup();
    render(<Harness min={25} />);
    await user.clear(input());
    await user.type(input(), "3");
    await user.tab();
    expect(valueOf()).toBe(25);
    expect(input()).toHaveProperty("value", "25");
  });

  it("accepts a typed value on Enter and caps it at 999", async () => {
    const user = userEvent.setup();
    render(<Harness min={1} />);
    await user.clear(input());
    await user.type(input(), "40{Enter}");
    expect(valueOf()).toBe(40);
    await user.clear(input());
    await user.type(input(), "5000{Enter}");
    expect(valueOf()).toBe(999);
    expect(plus().getAttribute("aria-disabled")).toBe("true");
  });

  it("steps with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Harness min={1} initial={5} />);
    await user.click(input());
    await user.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}");
    expect(valueOf()).toBe(6);
  });

  it("has 44px buttons (size-11)", () => {
    render(<Harness min={1} />);
    expect(minus().className).toContain("size-11");
    expect(plus().className).toContain("size-11");
  });
});
