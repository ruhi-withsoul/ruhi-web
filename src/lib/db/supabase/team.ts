import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  ADMIN_ROLES,
  type InviteResult,
  type Team,
  type TeamInvite,
  type TeamMember,
} from "../types";

/*
 * The team page, as the signed-in person. The database functions in
 * supabase/migrations/*_admin_team.sql check who may do what (owners
 * invite and remove staff); these only call them and read the answers.
 */

const memberRow = z.object({
  user_id: z.string(),
  name: z.string(),
  role: z.enum(ADMIN_ROLES),
  email: z.string(),
  created_at: z.string(),
});

const inviteRow = z.object({
  email: z.string(),
  name: z.string(),
  created_at: z.string(),
});

/** A team row as a domain member. */
export function toTeamMember(row: z.infer<typeof memberRow>): TeamMember {
  return {
    id: row.user_id,
    name: row.name,
    role: row.role,
    email: row.email,
    addedAt: row.created_at,
  };
}

/** An invite row as a domain invite. */
export function toTeamInvite(row: z.infer<typeof inviteRow>): TeamInvite {
  return { email: row.email, name: row.name, invitedAt: row.created_at };
}

/**
 * Everyone on the team (owners first) and the invites still waiting,
 * newest first. Null if unreadable (logged).
 */
export async function teamWith(
  client: Pick<SupabaseClient, "from" | "rpc">,
): Promise<Team | null> {
  const [members, invites] = await Promise.all([
    client.rpc("admin_team"),
    client
      .from("admin_invites")
      .select("email, name, created_at")
      .order("created_at", { ascending: false }),
  ]);
  const error = members.error ?? invites.error;
  if (error) {
    console.error("[db] team read failed", error.code, error.message);
    return null;
  }
  const parsedMembers = z.array(memberRow).safeParse(members.data ?? []);
  const parsedInvites = z.array(inviteRow).safeParse(invites.data ?? []);
  if (!parsedMembers.success || !parsedInvites.success) {
    console.error("[db] team rows had an unexpected shape");
    return null;
  }
  return {
    members: parsedMembers.data.map(toTeamMember),
    invites: parsedInvites.data.map(toTeamInvite),
  };
}

const inviteAnswer = z.enum(["added", "invited", "already", "denied"]);

/** Invite an email to the team as staff. */
export async function inviteWith(
  client: Pick<SupabaseClient, "rpc">,
  email: string,
  name: string,
): Promise<InviteResult> {
  const { data, error } = await client.rpc("invite_admin", {
    p_email: email,
    p_name: name,
  });
  if (error) {
    console.error("[db] invite failed", error.code, error.message);
    return "failed";
  }
  const parsed = inviteAnswer.safeParse(data);
  return parsed.success ? parsed.data : "failed";
}

/** Call a function that answers true or false; false on any error (logged). */
async function yesNo(
  client: Pick<SupabaseClient, "rpc">,
  fn: string,
  args: Record<string, unknown>,
): Promise<boolean> {
  const { data, error } = await client.rpc(fn, args);
  if (error) {
    console.error(`[db] ${fn} failed`, error.code, error.message);
    return false;
  }
  return data === true;
}

/** Take a staff member off the team. False if refused or failed. */
export function removeWith(
  client: Pick<SupabaseClient, "rpc">,
  userId: string,
): Promise<boolean> {
  return yesNo(client, "remove_admin", { p_user_id: userId });
}

/** Withdraw an unused invite. False if there was none or it failed. */
export function cancelInviteWith(
  client: Pick<SupabaseClient, "rpc">,
  email: string,
): Promise<boolean> {
  return yesNo(client, "cancel_admin_invite", { p_email: email });
}

/** Take up an invite for the signed-in person's email. True if they joined. */
export function claimInviteWith(
  client: Pick<SupabaseClient, "rpc">,
): Promise<boolean> {
  return yesNo(client, "claim_admin_invite", {});
}
