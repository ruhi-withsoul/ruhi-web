import { describe, expect, it } from "vitest";
import type { TrackedOrder } from "@/lib/db";
import { cancelledAt, trackSteps } from "./steps";

const order = (patch: Partial<TrackedOrder>): TrackedOrder => ({
  ref: "RUHI-7K3M",
  status: "new",
  placedAt: "2026-12-06T10:00:00Z",
  neededBy: "2026-12-20",
  subtotal: 36000,
  hasPriceOnRequest: false,
  lines: [],
  steps: [],
  ...patch,
});

describe("trackSteps", () => {
  it("shows a new order as sent, with the rest to come", () => {
    expect(trackSteps(order({}))).toEqual([
      { status: "new", state: "current", at: "2026-12-06T10:00:00Z" },
      { status: "confirmed", state: "next", at: null },
      { status: "ready", state: "next", at: null },
      { status: "dispatched", state: "next", at: null },
      { status: "delivered", state: "next", at: null },
    ]);
  });

  it("dates each step reached, the latest time it got there", () => {
    const steps = trackSteps(
      order({
        status: "dispatched",
        steps: [
          { status: "confirmed", at: "2026-12-07T09:00:00Z" },
          { status: "ready", at: "2026-12-08T09:00:00Z" },
          // Moved back, then on again.
          { status: "confirmed", at: "2026-12-08T10:00:00Z" },
          { status: "ready", at: "2026-12-09T09:00:00Z" },
          { status: "dispatched", at: "2026-12-09T15:00:00Z" },
        ],
      }),
    );
    expect(steps?.map(({ state, at }) => [state, at])).toEqual([
      ["done", "2026-12-06T10:00:00Z"],
      ["done", "2026-12-08T10:00:00Z"],
      ["done", "2026-12-09T09:00:00Z"],
      ["current", "2026-12-09T15:00:00Z"],
      ["next", null],
    ]);
  });

  it("shows a skipped step as done, without a date", () => {
    const steps = trackSteps(
      order({
        status: "delivered",
        steps: [
          { status: "confirmed", at: "2026-12-07T09:00:00Z" },
          { status: "ready", at: "2026-12-08T09:00:00Z" },
          { status: "delivered", at: "2026-12-08T17:00:00Z" },
        ],
      }),
    );
    expect(steps?.[3]).toEqual({
      status: "dispatched",
      state: "done",
      at: null,
    });
    expect(steps?.[4]).toEqual({
      status: "delivered",
      state: "current",
      at: "2026-12-08T17:00:00Z",
    });
  });

  it("has no steps for a cancelled order, only when", () => {
    const cancelled = order({
      status: "cancelled",
      steps: [{ status: "cancelled", at: "2026-12-07T09:00:00Z" }],
    });
    expect(trackSteps(cancelled)).toBeNull();
    expect(cancelledAt(cancelled)).toBe("2026-12-07T09:00:00Z");
    expect(cancelledAt(order({ status: "cancelled" }))).toBeNull();
  });
});
