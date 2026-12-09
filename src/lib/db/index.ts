import "server-only";
import { env } from "@/config/env";
import {
  currentAccountWith,
  myOrdersWith,
  profileWith,
  saveProfileWith,
} from "./supabase/account";
import {
  addNoteWith,
  adminWith,
  listOrdersWith,
  orderDetailWith,
  overviewWith,
  setStatusWith,
} from "./supabase/admin";
import {
  addEnquiryNoteWith,
  enquiryCountsWith,
  enquiryDetailWith,
  listEnquiriesWith,
  setEnquiryStatusWith,
} from "./supabase/admin-enquiries";
import { getServerClient } from "./supabase/client";
import { saveEnquiryWith } from "./supabase/enquiries";
import { saveOrderWith } from "./supabase/orders";
import { getSessionClient } from "./supabase/session";
import { trackOrderWith } from "./supabase/track";
import {
  cancelInviteWith,
  claimInviteWith,
  inviteWith,
  removeWith,
  teamWith,
} from "./supabase/team";
import type {
  Account,
  Admin,
  EnquiryCounts,
  EnquiryDetail,
  EnquiryFilter,
  EnquirySearch,
  EnquiryStatus,
  EnquirySummary,
  InviteResult,
  MyOrder,
  NewEnquiry,
  NewOrder,
  OrderDetail,
  OrderFilter,
  OrderOverview,
  OrderSearch,
  OrderStatus,
  OrderSummary,
  Profile,
  SaveEnquiryResult,
  SaveOrderResult,
  StatusChangeResult,
  Team,
  TrackedOrder,
} from "./types";

/*
 * The site's database and accounts, server only. App code imports
 * "@/lib/db" (server), "@/lib/db/browser" (sign-in in the browser) or
 * "@/lib/db/proxy" (src/proxy.ts), nothing else; only lib/db/supabase knows
 * Supabase (ESLint enforces).
 *
 * Functions that read the session read cookies: render their callers
 * behind <Suspense>, or call them from a server action or route handler.
 */

export type * from "./types";
export { ADMIN_ROLES, ENQUIRY_STATUSES } from "./types";
export {
  OPEN_ORDER_STATUSES,
  ORDER_STATUSES,
  isOpenOrder,
} from "@/lib/order-status";
export { ORDER_LIST_LIMIT } from "./supabase/admin";
export { ENQUIRY_LIST_LIMIT } from "./supabase/admin-enquiries";

/**
 * Save a new order with its lines, both or neither. Never throws.
 * "duplicateRef" means try again with a new ref.
 */
export async function saveOrder(order: NewOrder): Promise<SaveOrderResult> {
  if (env.DB_SOURCE === "off") return { status: "skipped" };
  try {
    return await saveOrderWith(getServerClient(), order);
  } catch (error) {
    console.error("[db] saveOrder failed", error);
    return { status: "failed" };
  }
}

/**
 * Save a wedding or large-order enquiry. Never throws. "duplicateRef"
 * means try again with a new ref.
 */
export async function saveEnquiry(
  enquiry: NewEnquiry,
): Promise<SaveEnquiryResult> {
  if (env.DB_SOURCE === "off") return { status: "skipped" };
  try {
    return await saveEnquiryWith(getServerClient(), enquiry);
  } catch (error) {
    console.error("[db] saveEnquiry failed", error);
    return { status: "failed" };
  }
}

/**
 * An order by its ref and the phone given at checkout (both in stored
 * form), for /track. Null when nothing matches; "failed" if unreadable.
 * Never throws. Reads with the secret key: callers must not widen what it
 * returns.
 */
export async function trackOrder(
  ref: string,
  phone: string,
): Promise<TrackedOrder | null | "failed"> {
  if (env.DB_SOURCE === "off") return null;
  try {
    return await trackOrderWith(getServerClient(), ref, phone);
  } catch (error) {
    console.error("[db] trackOrder failed", error);
    return "failed";
  }
}

/** The signed-in customer, verified, or null. Never throws. */
export async function getCurrentAccount(): Promise<Account | null> {
  return currentAccountWith(await getSessionClient());
}

/**
 * Finish a sign-in that came back with a code (Google, or the link in a
 * sign-in email): swap it for a session. Route handlers only (sets cookies).
 */
export async function finishSignIn(code: string): Promise<boolean> {
  try {
    const client = await getSessionClient();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (error) console.error("[db] sign-in exchange failed", error.code);
    return !error;
  } catch (error) {
    console.error("[db] sign-in exchange threw", error);
    return false;
  }
}

/** Sign out on this device. Actions only (clears cookies). */
export async function signOut(): Promise<void> {
  const client = await getSessionClient();
  await client.auth.signOut({ scope: "local" });
}

/** The signed-in customer's saved details, or null. */
export async function getMyProfile(account: Account): Promise<Profile | null> {
  return profileWith(await getSessionClient(), account.id);
}

/** Remember the signed-in customer's details. False if it failed. */
export async function saveMyProfile(
  account: Account,
  profile: Profile,
): Promise<boolean> {
  return saveProfileWith(await getSessionClient(), account.id, profile);
}

/** The signed-in customer's orders, newest first; null if unreadable. */
export async function listMyOrders(
  account: Account,
): Promise<MyOrder[] | null> {
  return myOrdersWith(await getSessionClient(), account.id);
}

// ---------------------------------------------------------------------------
// Orders desk (/admin). All as the signed-in person: row level security
// gives the team every order and anyone else only their own. The app's
// own checks (getAdmin) decide what to show; the database decides what
// can be read or changed.

/**
 * The signed-in person if they are on the Ruhi team, else null. Someone
 * invited by email joins here, the first time they come signed in with it.
 */
export async function getAdmin(account: Account): Promise<Admin | null> {
  const client = await getSessionClient();
  const admin = await adminWith(client, account.id);
  if (admin || !account.email) return admin;
  return (await claimInviteWith(client)) ? adminWith(client, account.id) : null;
}

/** Tab counts and the overview strip; null if unreadable. */
export async function getOrderOverview(
  today: string,
  soonDays: number,
): Promise<OrderOverview | null> {
  return overviewWith(await getSessionClient(), today, soonDays);
}

/** One tab of orders, optionally searched; null if unreadable. */
export async function listOrders(
  filter: OrderFilter,
  search: OrderSearch | null,
): Promise<{ orders: OrderSummary[]; more: boolean } | null> {
  return listOrdersWith(await getSessionClient(), filter, search);
}

/** One order by ref; null if there is none, "failed" if unreadable. */
export async function getOrder(
  ref: string,
): Promise<OrderDetail | null | "failed"> {
  return orderDetailWith(await getSessionClient(), ref);
}

/** Change an order's status if it is still `from`. Actions only. */
export async function setOrderStatus(
  ref: string,
  from: OrderStatus,
  to: OrderStatus,
): Promise<StatusChangeResult> {
  return setStatusWith(await getSessionClient(), ref, from, to);
}

/** Add a private note to an order. False if it failed. Actions only. */
export async function addOrderNote(
  ref: string,
  body: string,
): Promise<boolean> {
  return addNoteWith(await getSessionClient(), ref, body);
}

// ---------------------------------------------------------------------------
// Enquiries desk (/admin/enquiries). As the signed-in person: row level
// security lets only the team read enquiries.

/** Tab counts; null if unreadable. */
export async function getEnquiryCounts(): Promise<EnquiryCounts | null> {
  return enquiryCountsWith(await getSessionClient());
}

/** One tab of enquiries, optionally searched; null if unreadable. */
export async function listEnquiries(
  filter: EnquiryFilter,
  search: EnquirySearch | null,
): Promise<{ enquiries: EnquirySummary[]; more: boolean } | null> {
  return listEnquiriesWith(await getSessionClient(), filter, search);
}

/** One enquiry by ref; null if there is none, "failed" if unreadable. */
export async function getEnquiry(
  ref: string,
): Promise<EnquiryDetail | null | "failed"> {
  return enquiryDetailWith(await getSessionClient(), ref);
}

/** Change an enquiry's status if it is still `from`. Actions only. */
export async function setEnquiryStatus(
  ref: string,
  from: EnquiryStatus,
  to: EnquiryStatus,
): Promise<StatusChangeResult> {
  return setEnquiryStatusWith(await getSessionClient(), ref, from, to);
}

/** Add a private note to an enquiry. False if it failed. Actions only. */
export async function addEnquiryNote(
  ref: string,
  body: string,
): Promise<boolean> {
  return addEnquiryNoteWith(await getSessionClient(), ref, body);
}

// ---------------------------------------------------------------------------
// The team (/admin/team). The database lets owners invite and remove staff,
// and everyone on the team see who is on it.

/** Everyone on the team and the invites still waiting; null if unreadable. */
export async function getTeam(): Promise<Team | null> {
  return teamWith(await getSessionClient());
}

/** Invite an email to the team as staff. Actions only. */
export async function inviteAdmin(
  email: string,
  name: string,
): Promise<InviteResult> {
  return inviteWith(await getSessionClient(), email, name);
}

/** Take a staff member off the team. False if refused. Actions only. */
export async function removeAdmin(userId: string): Promise<boolean> {
  return removeWith(await getSessionClient(), userId);
}

/** Withdraw an unused invite. False if there was none. Actions only. */
export async function cancelAdminInvite(email: string): Promise<boolean> {
  return cancelInviteWith(await getSessionClient(), email);
}
