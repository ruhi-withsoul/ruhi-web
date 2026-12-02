import type { SectionTone } from "@/components/ui/section-tones";

/** A listing's ground, by its place among its kind: maroon and plum in turn. */
export function listingTone(index: number): SectionTone {
  return index % 2 === 0 ? "maroon" : "plum";
}
