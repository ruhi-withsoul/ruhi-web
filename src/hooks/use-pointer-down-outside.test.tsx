// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { usePointerDownOutside } from "./use-pointer-down-outside";

function Popup({ open, onOutside }: { open: boolean; onOutside: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  usePointerDownOutside(ref, open, onOutside);
  return (
    <>
      <div ref={ref}>inside</div>
      <p>outside</p>
    </>
  );
}

describe("usePointerDownOutside", () => {
  it("calls back for presses outside only, while open", () => {
    const onOutside = vi.fn();
    const { rerender } = render(<Popup open onOutside={onOutside} />);

    fireEvent.pointerDown(screen.getByText("inside"));
    expect(onOutside).not.toHaveBeenCalled();

    fireEvent.pointerDown(screen.getByText("outside"));
    expect(onOutside).toHaveBeenCalledTimes(1);

    rerender(<Popup open={false} onOutside={onOutside} />);
    fireEvent.pointerDown(screen.getByText("outside"));
    expect(onOutside).toHaveBeenCalledTimes(1);
  });
});
