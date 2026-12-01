import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Collections" };

/** Every collection. The grid arrives in Phase 5. */
export default function CollectionsPage() {
  return (
    <ComingSoon heading="Collections">
      <p>Gathered with care, for the moments that matter. Coming soon.</p>
    </ComingSoon>
  );
}
