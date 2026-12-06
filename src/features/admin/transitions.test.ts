import { describe, expect, it } from "vitest";
import type { OrderStatus } from "@/lib/db";
import { STATUS_MOVES, canMove } from "./transitions";

const ORDER_STATUSES = Object.keys(STATUS_MOVES) as OrderStatus[];

describe("STATUS_MOVES", () => {
  it("offers at most one main step per status", () => {
    for (const status of ORDER_STATUSES) {
      const primary = STATUS_MOVES[status].filter((move) => move.primary);
      expect(primary.length).toBeLessThanOrEqual(1);
    }
  });

  it("never moves an order to the status it has", () => {
    for (const status of ORDER_STATUSES) {
      expect(canMove(status, status)).toBe(false);
    }
  });

  it("asks before cancelling", () => {
    for (const status of ORDER_STATUSES) {
      for (const move of STATUS_MOVES[status]) {
        if (move.to === "cancelled") expect(move.confirm).toBe(true);
      }
    }
  });

  it("lets every finished order be reopened", () => {
    expect(canMove("delivered", "confirmed")).toBe(true);
    expect(canMove("cancelled", "new")).toBe(true);
  });
});
