"use client";

import { useEffect, useState } from "react";
import { loadCheckoutAccount, type CheckoutAccount } from "./server";

export type CheckoutAccountState =
  { state: "loading" } | { state: "ready"; account: CheckoutAccount };

/**
 * Who is checking out, asked once on load (alongside the bag). Any failure
 * counts as a guest: an account is never needed to order.
 */
export function useCheckoutAccount(): CheckoutAccountState {
  const [result, setResult] = useState<CheckoutAccountState>({
    state: "loading",
  });
  useEffect(() => {
    let live = true;
    loadCheckoutAccount()
      .catch(() => null)
      .then((account) => {
        if (live) setResult({ state: "ready", account });
      });
    return () => {
      live = false;
    };
  }, []);
  return result;
}
