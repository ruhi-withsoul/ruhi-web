import type { OrderStatus } from "@/lib/db";

export type StatusMove = {
  to: OrderStatus;
  /** Button text. */
  label: string;
  /** The main next step: the solid button. */
  primary?: boolean;
  /** Needs a second tap to be sure (cancelling). */
  confirm?: boolean;
};

/**
 * What an order can move to from each status, main step first. Anything
 * can be undone: a finished order can be reopened.
 */
export const STATUS_MOVES: Record<OrderStatus, StatusMove[]> = {
  new: [
    { to: "confirmed", label: "Confirm order", primary: true },
    { to: "cancelled", label: "Cancel order", confirm: true },
  ],
  confirmed: [
    { to: "delivered", label: "Mark delivered", primary: true },
    { to: "new", label: "Back to new" },
    { to: "cancelled", label: "Cancel order", confirm: true },
  ],
  delivered: [{ to: "confirmed", label: "Reopen as confirmed" }],
  cancelled: [{ to: "new", label: "Reopen as new" }],
};

/** True if the desk offers moving `from` → `to` (undo is the reverse move). */
export function canMove(from: OrderStatus, to: OrderStatus): boolean {
  return STATUS_MOVES[from].some((move) => move.to === to);
}
