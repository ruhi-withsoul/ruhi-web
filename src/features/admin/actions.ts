"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { ENQUIRY_REF_PATTERN, REF_PATTERN } from "@/features/checkout/ref";
import {
  ENQUIRY_STATUSES,
  ORDER_STATUSES,
  addEnquiryNote,
  addOrderNote,
  getAdmin,
  getCurrentAccount,
  setEnquiryStatus,
  setOrderStatus,
} from "@/lib/db";
import { NOTE_MAX, type ActionProblem } from "./messages";
import { ENQUIRY_MOVES, canMove, canMoveIn } from "./transitions";

export type AdminActionResult =
  { ok: true } | { ok: false; problem: ActionProblem };

/**
 * Who may act: signed in and on the team. The database checks again (row
 * level security); this gives a clear answer instead of a silent no-op.
 */
async function checkAdmin(): Promise<ActionProblem | null> {
  const account = await getCurrentAccount();
  if (!account) return "signedOut";
  return (await getAdmin(account)) ? null : "notAdmin";
}

const statusInput = z
  .object({
    ref: z.string().regex(REF_PATTERN),
    from: z.enum(ORDER_STATUSES),
    to: z.enum(ORDER_STATUSES),
  })
  // A move the desk offers, or its undo.
  .refine(({ from, to }) => canMove(from, to) || canMove(to, from));

/**
 * Move an order from one status to another, only if it is still `from`
 * (else "stale": someone got there first). Refreshes the page either way
 * so the desk shows the latest.
 */
export async function setStatusAction(
  input: unknown,
): Promise<AdminActionResult> {
  const parsed = statusInput.safeParse(input);
  if (!parsed.success) return { ok: false, problem: "failed" };
  const problem = await checkAdmin();
  if (problem) return { ok: false, problem };

  const { ref, from, to } = parsed.data;
  const result = await setOrderStatus(ref, from, to);
  if (result.status !== "failed") refresh();
  if (result.status === "changed") return { ok: true };
  return { ok: false, problem: result.status };
}

const noteInput = z.object({
  ref: z.string().regex(REF_PATTERN),
  body: z.string().trim().max(NOTE_MAX),
});

/** Add a private note to an order's history. */
export async function addNoteAction(
  input: unknown,
): Promise<AdminActionResult> {
  const parsed = noteInput.safeParse(input);
  if (!parsed.success) return { ok: false, problem: "failed" };
  if (!parsed.data.body) return { ok: false, problem: "emptyNote" };
  const problem = await checkAdmin();
  if (problem) return { ok: false, problem };

  const saved = await addOrderNote(parsed.data.ref, parsed.data.body);
  if (!saved) return { ok: false, problem: "failed" };
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Enquiries: the same two actions, on enquiries.

const enquiryStatusInput = z
  .object({
    ref: z.string().regex(ENQUIRY_REF_PATTERN),
    from: z.enum(ENQUIRY_STATUSES),
    to: z.enum(ENQUIRY_STATUSES),
  })
  .refine(
    ({ from, to }) =>
      canMoveIn(ENQUIRY_MOVES, from, to) || canMoveIn(ENQUIRY_MOVES, to, from),
  );

/** Move an enquiry from one status to another, only if it is still `from`. */
export async function setEnquiryStatusAction(
  input: unknown,
): Promise<AdminActionResult> {
  const parsed = enquiryStatusInput.safeParse(input);
  if (!parsed.success) return { ok: false, problem: "failed" };
  const problem = await checkAdmin();
  if (problem) return { ok: false, problem };

  const { ref, from, to } = parsed.data;
  const result = await setEnquiryStatus(ref, from, to);
  if (result.status !== "failed") refresh();
  if (result.status === "changed") return { ok: true };
  return { ok: false, problem: result.status };
}

const enquiryNoteInput = z.object({
  ref: z.string().regex(ENQUIRY_REF_PATTERN),
  body: z.string().trim().max(NOTE_MAX),
});

/** Add a private note to an enquiry's history. */
export async function addEnquiryNoteAction(
  input: unknown,
): Promise<AdminActionResult> {
  const parsed = enquiryNoteInput.safeParse(input);
  if (!parsed.success) return { ok: false, problem: "failed" };
  if (!parsed.data.body) return { ok: false, problem: "emptyNote" };
  const problem = await checkAdmin();
  if (problem) return { ok: false, problem };

  const saved = await addEnquiryNote(parsed.data.ref, parsed.data.body);
  if (!saved) return { ok: false, problem: "failed" };
  refresh();
  return { ok: true };
}
