// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { ChoiceGroup } from "./choice-group";

afterEach(cleanup);

const SIZES = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large" },
] as const;

function One({ error }: { error?: string }) {
  const [value, setValue] = useState<"s" | "m" | "l" | "">("");
  return (
    <ChoiceGroup
      id="size"
      name="size"
      legend="Size"
      options={SIZES}
      value={value}
      onChange={setValue}
      error={error}
    />
  );
}

function Many() {
  const [value, setValue] = useState<("s" | "m" | "l")[]>([]);
  return (
    <>
      <ChoiceGroup
        id="sizes"
        name="sizes"
        legend="Sizes"
        multiple
        options={SIZES}
        value={value}
        onChange={setValue}
      />
      <output>{value.join(",")}</output>
    </>
  );
}

describe("ChoiceGroup", () => {
  it("is a named group of radios", () => {
    render(<One />);
    expect(screen.getByRole("group", { name: "Size" })).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("picks one with a click or the arrow keys", async () => {
    const user = userEvent.setup();
    render(<One />);
    await user.click(screen.getByText("Medium"));
    expect(
      screen.getByRole<HTMLInputElement>("radio", { name: "Medium" }).checked,
    ).toBe(true);
    await user.keyboard("{ArrowRight}");
    expect(
      screen.getByRole<HTMLInputElement>("radio", { name: "Large" }).checked,
    ).toBe(true);
  });

  it("puts the id on the first input, so focus can move to the group", () => {
    render(<One />);
    expect(document.getElementById("size")).toBe(
      screen.getByRole("radio", { name: "Small" }),
    );
  });

  it("ties its error to the group and marks the inputs", () => {
    render(<One error="Please choose a size." />);
    const group = screen.getByRole("group", { name: "Size" });
    expect(group.getAttribute("aria-describedby")).toBe("size-error");
    expect(
      screen.getByRole("radio", { name: "Small" }).getAttribute("aria-invalid"),
    ).toBe("true");
  });

  it("with `multiple`, ticks and unticks checkboxes", async () => {
    const user = userEvent.setup();
    render(<Many />);
    await user.click(screen.getByRole("checkbox", { name: "Large" }));
    await user.click(screen.getByRole("checkbox", { name: "Small" }));
    expect(screen.getByRole("status").textContent).toBe("l,s");
    await user.click(screen.getByRole("checkbox", { name: "Large" }));
    expect(screen.getByRole("status").textContent).toBe("s");
  });
});
