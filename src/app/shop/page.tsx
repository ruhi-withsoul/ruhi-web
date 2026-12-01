import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Shop" };

/** Everything we make. The product listing arrives in Phase 5. */
export default function ShopPage() {
  return (
    <ComingSoon heading="Shop">
      <p>
        Chocolates, cashews and flowers, packed by hand. Our shelves are nearly
        ready.
      </p>
    </ComingSoon>
  );
}
