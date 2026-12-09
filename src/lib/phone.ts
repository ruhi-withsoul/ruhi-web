import { WHATSAPP_NUMBER_PATTERN } from "@/config/patterns";

/*
 * Phone numbers as stored: digits with the country code, no "+", e.g.
 * "919812345678" (the database checks the same shape). One form, so an
 * order is found however the number was typed.
 */

/** An Indian mobile without the country code: 10 digits, starting 6 to 9. */
const INDIAN_MOBILE = /^[6-9]\d{9}$/;

/**
 * A phone number as people write it, in the stored form, or null if it
 * can't be one. Indian mobiles may come bare ("98123 45678"), with a 0
 * ("09812345678") or with 91 / +91. Other countries need their "+" code
 * (family abroad often order for someone here): "+971 50 123 4567".
 */
export function normalisePhone(input: string): string | null {
  const trimmed = input.trim();
  const international = trimmed.startsWith("+") || trimmed.startsWith("00");
  // Spaces, hyphens, dots and brackets are how people group digits.
  if (/[^\d\s\-.()+]/.test(trimmed) || trimmed.lastIndexOf("+") > 0) {
    return null;
  }
  let digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("00")) digits = digits.slice(2);
  if (!international) {
    if (INDIAN_MOBILE.test(digits)) digits = `91${digits}`;
    else if (/^0[6-9]\d{9}$/.test(digits)) digits = `91${digits.slice(1)}`;
    else if (!/^91[6-9]\d{9}$/.test(digits)) return null;
  }
  if (digits.startsWith("91") && !INDIAN_MOBILE.test(digits.slice(2))) {
    return null;
  }
  return WHATSAPP_NUMBER_PATTERN.test(digits) ? digits : null;
}

/**
 * A stored number for people to read: "+91 98123 45678" for India,
 * "+971501234567" for anywhere else (their groupings differ).
 */
export function formatPhone(stored: string): string {
  if (/^91[6-9]\d{9}$/.test(stored)) {
    return `+91 ${stored.slice(2, 7)} ${stored.slice(7)}`;
  }
  return `+${stored}`;
}
