import type {
  AdminRole,
  EnquiryFilter,
  EnquiryStatus,
  OrderFilter,
  OrderStatus,
} from "@/lib/db";

/*
 * Desk copy in one place. The team's words, not the customer's: a new
 * order is "New" here and "Sent to us" in Your account.
 */

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "New",
  confirmed: "Confirmed",
  ready: "Ready",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const FILTER_LABELS: Record<OrderFilter, string> = {
  open: "Open",
  ...STATUS_LABELS,
  all: "All",
};

/** What the history says a status change did. */
export const STATUS_EVENT_LABELS: Record<OrderStatus, string> = {
  new: "Marked as new",
  confirmed: "Confirmed",
  ready: "Marked ready",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** After a change, beside Undo. */
export const STATUS_DONE: Record<OrderStatus, string> = {
  new: "Moved back to new.",
  confirmed: "Order confirmed.",
  ready: "Marked as ready.",
  dispatched: "Marked as dispatched.",
  delivered: "Marked as delivered.",
  cancelled: "Order cancelled.",
};

export const EMPTY_LIST: Record<OrderFilter, string> = {
  open: "Nothing open. Every order is delivered or cancelled.",
  new: "No new orders waiting.",
  confirmed: "No confirmed orders waiting to be made up.",
  ready: "Nothing packed and waiting to go out.",
  dispatched: "Nothing on its way just now.",
  delivered: "No delivered orders yet.",
  cancelled: "No cancelled orders.",
  all: "No orders yet.",
};

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  replied: "Replied",
  booked: "Booked",
  closed: "Closed",
};

export const ENQUIRY_FILTER_LABELS: Record<EnquiryFilter, string> = {
  open: "Open",
  ...ENQUIRY_STATUS_LABELS,
  all: "All",
};

export const ENQUIRY_EVENT_LABELS: Record<EnquiryStatus, string> = {
  new: "Marked as new",
  replied: "Marked replied",
  booked: "Booked",
  closed: "Closed",
};

export const ENQUIRY_DONE: Record<EnquiryStatus, string> = {
  new: "Moved back to new.",
  replied: "Marked as replied.",
  booked: "Marked as booked.",
  closed: "Enquiry closed.",
};

export const ENQUIRY_EMPTY_LIST: Record<EnquiryFilter, string> = {
  open: "Nothing open. Every enquiry is booked or closed.",
  new: "No new enquiries waiting for a reply.",
  replied: "No enquiries waiting to hear back.",
  booked: "No booked enquiries yet.",
  closed: "No closed enquiries.",
  all: "No enquiries yet.",
};

export const ACTION_PROBLEMS = {
  signedOut: "Please sign in again.",
  notAdmin: "This account can't make changes on the desk.",
  stale: "Someone changed this a moment ago. Here is the latest.",
  failed: "That didn't save. Please try again.",
  emptyNote: "Write a note first.",
} as const;

export type ActionProblem = keyof typeof ACTION_PROBLEMS;

/** How each checkout provider is named; unknown ones show as stored. */
export const PROVIDER_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
};

/** Max length of a private note (the database checks 1000 too). */
export const NOTE_MAX = 1000;

/** Max length of a team member's name (the database checks 40 too). */
export const TEAM_NAME_MAX = 40;

export const ROLE_LABELS: Record<AdminRole, string> = {
  owner: "Owner",
  staff: "Staff",
};

/** What each role may do, as the team page explains it. */
export const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  owner:
    "Everything staff can do, and invites or removes people. An owner can’t be removed from this page.",
  staff: "Sees every order and enquiry, updates them, and adds private notes.",
};

/** Under the team page's heading. */
export const TEAM_INTRO = {
  owner:
    "Everyone here can open the orders and enquiries desks. You can invite people and remove staff.",
  staff:
    "Everyone here can open the orders and enquiries desks. To add or remove someone, ask an owner.",
} as const;

/** How an invite works, beside the invite form. */
export const INVITE_STEPS = [
  "Add their name and the email they sign in with.",
  "They sign in on the site with that email, by code or Google.",
  "The desk opens for them, as staff.",
] as const;

/** What the team page says after an invite. */
export const INVITE_DONE = {
  added: (name: string) => `${name} is on the team now.`,
  invited: (name: string, email: string) =>
    `Invited. ${name} joins the first time they sign in with ${email} and open the orders desk.`,
} as const;

export const TEAM_PROBLEMS = {
  signedOut: "Please sign in again.",
  notOwner: "Only an owner can change the team.",
  badEmail: "Enter an email address, like name@example.com.",
  badName: `Enter a name of up to ${TEAM_NAME_MAX} characters.`,
  already: "That email is on the team already.",
  failed: "That didn't save. Please try again.",
} as const;

export type TeamProblem = keyof typeof TEAM_PROBLEMS;
