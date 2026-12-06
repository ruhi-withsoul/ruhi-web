"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { EMAIL_PATTERN } from "@/config/patterns";
import {
  cancelAdminInvite,
  getAdmin,
  getCurrentAccount,
  inviteAdmin,
  removeAdmin,
} from "@/lib/db";
import { TEAM_NAME_MAX, type TeamProblem } from "./messages";

export type TeamActionResult =
  { ok: true } | { ok: false; problem: TeamProblem };

export type InviteActionResult =
  | { ok: true; outcome: "added" | "invited" }
  | { ok: false; problem: TeamProblem };

/**
 * Who may change the team: signed in and an owner. The database checks
 * again; this gives a clear answer instead of a quiet "no".
 */
async function checkOwner(): Promise<TeamProblem | null> {
  const account = await getCurrentAccount();
  if (!account) return "signedOut";
  return (await getAdmin(account))?.role === "owner" ? null : "notOwner";
}

const inviteInput = z.object({
  email: z.string().trim().toLowerCase().max(254).regex(EMAIL_PATTERN),
  name: z.string().trim().min(1).max(TEAM_NAME_MAX),
});

/** Invite someone to the team as staff, by email. */
export async function inviteAdminAction(
  input: unknown,
): Promise<InviteActionResult> {
  const parsed = inviteInput.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return { ok: false, problem: field === "name" ? "badName" : "badEmail" };
  }
  const problem = await checkOwner();
  if (problem) return { ok: false, problem };

  const result = await inviteAdmin(parsed.data.email, parsed.data.name);
  if (result === "added" || result === "invited") {
    refresh();
    return { ok: true, outcome: result };
  }
  const problems = {
    already: "already",
    denied: "notOwner",
    failed: "failed",
  } as const;
  return { ok: false, problem: problems[result] };
}

/** Take a staff member off the team. Bound to their id by the page. */
export async function removeAdminAction(
  userId: string,
): Promise<TeamActionResult> {
  if (!z.uuid().safeParse(userId).success) {
    return { ok: false, problem: "failed" };
  }
  const problem = await checkOwner();
  if (problem) return { ok: false, problem };
  const removed = await removeAdmin(userId);
  refresh();
  return removed ? { ok: true } : { ok: false, problem: "failed" };
}

/** Withdraw an invite. Bound to its email by the page. */
export async function cancelInviteAction(
  email: string,
): Promise<TeamActionResult> {
  if (!EMAIL_PATTERN.test(email)) return { ok: false, problem: "failed" };
  const problem = await checkOwner();
  if (problem) return { ok: false, problem };
  const cancelled = await cancelAdminInvite(email);
  refresh();
  return cancelled ? { ok: true } : { ok: false, problem: "failed" };
}
