import { describe, expect, it } from "vitest";
import type { OrderStatus } from "@/lib/db";
import {
  ENQUIRY_MOVES,
  STATUS_MOVES,
  canMove,
  canMoveIn,
  type StatusMove,
} from "./transitions";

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
        if (move.to === "cancelled") expect(move.confirm).toBeDefined();
      }
    }
  });

  it("lets every finished order be reopened", () => {
    expect(canMove("delivered", "dispatched")).toBe(true);
    expect(canMove("cancelled", "new")).toBe(true);
  });

  it("walks an order from new to delivered by its main steps", () => {
    let current: OrderStatus = "new";
    const path: OrderStatus[] = [current];
    // Bounded, in case a main step ever loops back.
    for (let i = 0; i < ORDER_STATUSES.length; i++) {
      const next: StatusMove | undefined = STATUS_MOVES[current].find(
        (move) => move.primary,
      );
      if (!next) break;
      current = next.to;
      path.push(current);
    }
    expect(path).toEqual([
      "new",
      "confirmed",
      "ready",
      "dispatched",
      "delivered",
    ]);
  });

  it("lets a ready order be handed over without dispatching", () => {
    expect(canMove("ready", "delivered")).toBe(true);
  });
});

describe("ENQUIRY_MOVES", () => {
  const statuses = Object.keys(ENQUIRY_MOVES) as (keyof typeof ENQUIRY_MOVES)[];

  it("offers at most one main step, never to the same status", () => {
    for (const status of statuses) {
      const moves = ENQUIRY_MOVES[status];
      expect(moves.filter((move) => move.primary).length).toBeLessThanOrEqual(
        1,
      );
      expect(canMoveIn(ENQUIRY_MOVES, status, status)).toBe(false);
    }
  });

  it("asks before closing, and anything can be reopened", () => {
    for (const status of statuses) {
      for (const move of ENQUIRY_MOVES[status]) {
        if (move.to === "closed") expect(move.confirm).toBeDefined();
      }
    }
    expect(canMoveIn(ENQUIRY_MOVES, "booked", "replied")).toBe(true);
    expect(canMoveIn(ENQUIRY_MOVES, "closed", "new")).toBe(true);
  });
});
