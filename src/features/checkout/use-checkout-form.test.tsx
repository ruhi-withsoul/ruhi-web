// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import type { ChangeEvent, FormEvent } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MESSAGES } from "./details";
import { useCheckoutForm } from "./use-checkout-form";

const dates = { today: "2026-12-04", earliestDate: "2026-12-07" };
const event = { preventDefault: () => {} } as FormEvent;

type Options = Parameters<typeof useCheckoutForm>[0];

function setup(overrides: Partial<Options> = {}) {
  const onSubmit = vi.fn();
  const onEdit = vi.fn();
  const props: Options = {
    dates,
    blocked: false,
    pending: false,
    onSubmit,
    onEdit,
    ...overrides,
  };
  const hook = renderHook((p: Options) => useCheckoutForm(p), {
    initialProps: props,
  });
  return { ...hook, props, onSubmit, onEdit };
}

describe("useCheckoutForm", () => {
  beforeEach(() => sessionStorage.clear());

  it("shows no errors until the first try to send", () => {
    const { result, onSubmit } = setup();
    expect(result.current.shown).toEqual({});

    act(() => result.current.submit(event));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.shown.name).toBe(MESSAGES.name);
    expect(result.current.inputProps("name")["aria-invalid"]).toBe(true);
  });

  it("re-checks as you type after a try, and keeps details for the session", () => {
    const { result, onEdit } = setup();
    act(() => result.current.submit(event));
    act(() => result.current.update("name", "Anu"));

    expect(result.current.shown.name).toBeUndefined();
    expect(onEdit).toHaveBeenCalled();
    expect(
      JSON.parse(sessionStorage.getItem("ruhi-checkout-details") ?? "{}"),
    ).toMatchObject({ name: "Anu" });
  });

  it("cleans input and lists extra describedby ids", () => {
    const { result } = setup();
    const props = result.current.inputProps("pincode", {
      clean: (v) => v.replace(/\D/g, ""),
      also: ["extra"],
    });
    act(() =>
      props.onChange({
        target: { value: "68 2001" },
      } as ChangeEvent<HTMLInputElement>),
    );
    expect(result.current.details.pincode).toBe("682001");
    expect(props["aria-describedby"]).toBe("extra");
  });

  it("lets server messages win", () => {
    const { result, rerender, props } = setup();
    rerender({ ...props, serverErrors: { town: "Server says no" } });
    expect(result.current.shown.town).toBe("Server says no");
  });

  it("does nothing while blocked or pending", () => {
    const { result, onSubmit } = setup({ blocked: true });
    act(() => result.current.submit(event));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.shown).toEqual({});
  });
});
