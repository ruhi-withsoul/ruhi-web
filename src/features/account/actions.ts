"use server";

import { redirect } from "next/navigation";
import {
  checkSavedDetails,
  type FieldErrors,
} from "@/features/checkout/details";
import { getCurrentAccount, saveMyProfile, signOut } from "@/lib/db";
import { routes } from "@/lib/routes";

export type SaveDetailsResult =
  { ok: true } | { ok: false; message: string; errors?: FieldErrors };

/**
 * Save name, phone, town and pincode on the signed-in account, checked with the
 * checkout form's rules. The account comes from the session, never from
 * the browser.
 */
export async function saveDetailsAction(
  input: unknown,
): Promise<SaveDetailsResult> {
  const account = await getCurrentAccount();
  if (!account) {
    return { ok: false, message: "Please sign in again to save your details." };
  }
  const check = checkSavedDetails(input);
  if (!check.ok) {
    return {
      ok: false,
      message: "Please check the details below.",
      errors: check.errors,
    };
  }
  const saved = await saveMyProfile(account, check.details);
  return saved
    ? { ok: true }
    : {
        ok: false,
        message: "We could not save your details just now. Please try again.",
      };
}

/** Sign out on this device, then home. */
export async function signOutAction(): Promise<void> {
  try {
    await signOut();
  } catch (error) {
    // The cookies may already be gone; home either way.
    console.error("[account] sign out failed", error);
  }
  redirect(routes.home);
}
