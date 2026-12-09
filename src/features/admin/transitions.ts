import type { EnquiryStatus, OrderStatus } from "@/lib/db";

/** Words for the "are you sure?" step of a move that asks twice. */
export type ConfirmWords = { question: string; yes: string; keep: string };

export type StatusMove<S extends string = OrderStatus> = {
  to: S;
  /** Button text. */
  label: string;
  /** The main next step: the solid button. */
  primary?: boolean;
  /** Needs a second tap to be sure (cancelling, closing). */
  confirm?: ConfirmWords;
};

export type StatusMoves<S extends string> = Record<S, StatusMove<S>[]>;

const CANCEL_ORDER: ConfirmWords = {
  question: "Cancel this order?",
  yes: "Yes, cancel it",
  keep: "Keep it",
};

/**
 * What an order can move to from each status, main step first. Anything
 * can be undone: a finished order can be reopened. A ready order picked
 * up or handed over in person can skip dispatched.
 */
export const STATUS_MOVES: StatusMoves<OrderStatus> = {
  new: [
    { to: "confirmed", label: "Confirm order", primary: true },
    { to: "cancelled", label: "Cancel order", confirm: CANCEL_ORDER },
  ],
  confirmed: [
    { to: "ready", label: "Mark ready", primary: true },
    { to: "new", label: "Back to new" },
    { to: "cancelled", label: "Cancel order", confirm: CANCEL_ORDER },
  ],
  ready: [
    { to: "dispatched", label: "Mark dispatched", primary: true },
    { to: "delivered", label: "Handed over in person" },
    { to: "confirmed", label: "Back to confirmed" },
    { to: "cancelled", label: "Cancel order", confirm: CANCEL_ORDER },
  ],
  dispatched: [
    { to: "delivered", label: "Mark delivered", primary: true },
    { to: "ready", label: "Back to ready" },
    { to: "cancelled", label: "Cancel order", confirm: CANCEL_ORDER },
  ],
  delivered: [{ to: "dispatched", label: "Reopen as dispatched" }],
  cancelled: [{ to: "new", label: "Reopen as new" }],
};

const CLOSE_ENQUIRY: ConfirmWords = {
  question: "Close this enquiry?",
  yes: "Yes, close it",
  keep: "Keep it open",
};

/**
 * An enquiry's steps: we reply with ideas and a quote, then it is booked
 * (it becomes an order) or closed. Anything can be reopened.
 */
export const ENQUIRY_MOVES: StatusMoves<EnquiryStatus> = {
  new: [
    { to: "replied", label: "Mark replied", primary: true },
    { to: "booked", label: "Mark booked" },
    { to: "closed", label: "Close", confirm: CLOSE_ENQUIRY },
  ],
  replied: [
    { to: "booked", label: "Mark booked", primary: true },
    { to: "new", label: "Back to new" },
    { to: "closed", label: "Close", confirm: CLOSE_ENQUIRY },
  ],
  booked: [{ to: "replied", label: "Reopen as replied" }],
  closed: [{ to: "new", label: "Reopen as new" }],
};

/** True if `moves` offers `from` → `to`. */
export function canMoveIn<S extends string>(
  moves: StatusMoves<S>,
  from: S,
  to: S,
): boolean {
  return moves[from].some((move) => move.to === to);
}

/** True if the desk offers moving an order `from` → `to`. */
export function canMove(from: OrderStatus, to: OrderStatus): boolean {
  return canMoveIn(STATUS_MOVES, from, to);
}
