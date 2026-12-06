"use server";

import { getProductsByIds } from "@/lib/cms";
import {
  getCurrentAccount,
  getMyProfile,
  saveMyProfile,
  saveOrder,
  type Profile,
} from "@/lib/db";
import { CHECKOUT_PROVIDER_ID } from "./providers";
import {
  LOAD_FAILED_MESSAGE,
  prepare,
  reconcile,
  type PrepareResult,
  type ReconcileResult,
} from "./prepare";

/*
 * Server actions for the bag and checkout. Both read products fresh from
 * the CMS in one batched request (getProductsByIds), so prices are never
 * stale; the browser sends only IDs and quantities.
 */

const deps = { findProducts: getProductsByIds };

/** Placing an order also saves it (lib/db); reconciling only reads. */
const orderDeps = {
  ...deps,
  saveOrder,
  providerId: CHECKOUT_PROVIDER_ID,
  getAccount: getCurrentAccount,
  rememberDetails: saveMyProfile,
};

/** Who is checking out: a guest (null), or an account and its saved details. */
export type CheckoutAccount = {
  email: string | null;
  saved: Profile | null;
} | null;

/**
 * For the checkout form: fill in saved details and say who is signed in.
 * Null for a guest, or if the account can't be read (checkout goes on).
 */
export async function loadCheckoutAccount(): Promise<CheckoutAccount> {
  try {
    const account = await getCurrentAccount();
    if (!account) return null;
    return { email: account.email, saved: await getMyProfile(account) };
  } catch (error) {
    console.error("[checkout] loadCheckoutAccount failed", error);
    return null;
  }
}

/**
 * The bag priced as of now: current name, image, option and unit price
 * for each line, its status, the subtotal and the earliest date.
 */
export async function reconcileBag(lines: unknown): Promise<ReconcileResult> {
  try {
    return await reconcile(lines, deps);
  } catch (error) {
    console.error("[checkout] reconcileBag failed", error);
    return { ok: false, message: LOAD_FAILED_MESSAGE };
  }
}

/**
 * Validate the details, reconcile again, and build the order draft, or
 * say what needs fixing.
 */
export async function prepareOrder(
  lines: unknown,
  details: unknown,
): Promise<PrepareResult> {
  try {
    return await prepare(lines, details, orderDeps);
  } catch (error) {
    console.error("[checkout] prepareOrder failed", error);
    return { ok: false, message: LOAD_FAILED_MESSAGE };
  }
}
