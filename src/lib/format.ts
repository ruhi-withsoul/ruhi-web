const LOCALE = "en-IN";
const CURRENCY = "INR";

// Formatters are costly to build, so create them once.
const wholeRupees = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});
const withPaise = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format an amount in paise as Indian rupees, e.g. `125000` → `"₹1,250"`.
 * Whole rupees drop the decimals; otherwise two are shown (`"₹1,250.50"`).
 * Uses Indian digit grouping (`"₹1,25,000"`).
 *
 * @param paise Integer amount in paise (1 rupee = 100 paise).
 * @throws {RangeError} If `paise` is not an integer; money must never be fractional paise.
 */
export function formatPrice(paise: number): string {
  if (!Number.isInteger(paise)) {
    throw new RangeError(
      `formatPrice expects integer paise, received ${paise}`,
    );
  }
  const formatter = paise % 100 === 0 ? wholeRupees : withPaise;
  return formatter.format(paise / 100);
}

/** "FSSAI no. 12345678901234", as the footer and food details show it. */
export function fssaiLabel(number: string): string {
  return `FSSAI no. ${number}`;
}
