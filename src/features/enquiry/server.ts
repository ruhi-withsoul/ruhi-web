"use server";

import { getCurrentAccount, saveEnquiry } from "@/lib/db";
import { ENQUIRY_PROVIDER_ID } from "@/features/checkout/providers";
import {
  FAILED_MESSAGE,
  prepareEnquiry,
  type SendEnquiryResult,
} from "./prepare";

/**
 * Check a wedding or large-order enquiry, save it, and return the draft
 * for the enquiry provider; or say what needs fixing.
 */
export async function sendEnquiry(input: unknown): Promise<SendEnquiryResult> {
  try {
    return await prepareEnquiry(input, {
      saveEnquiry,
      providerId: ENQUIRY_PROVIDER_ID,
      getAccount: getCurrentAccount,
    });
  } catch (error) {
    console.error("[enquiry] sendEnquiry failed", error);
    return { ok: false, message: FAILED_MESSAGE };
  }
}
