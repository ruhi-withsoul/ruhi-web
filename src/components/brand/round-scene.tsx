import type { ReactNode } from "react";
import { Bloom } from "@/components/motion/bloom";
import type { SectionTone } from "@/components/ui/section-tones";
import { cn } from "@/lib/utils/cn";

type RoundSceneProps = {
  /** The disc's ground; petal gaps take it too (--bg). Dark tones only. */
  tone: Extract<SectionTone, "maroon" | "plum">;
  /** Shapes on a 400 × 400 sheet, the disc centred at (200, 200). */
  children: ReactNode;
  className?: string;
};

const R = 198;

type RoundFloorProps = {
  /** Height of the floor line on the 400 × 400 sheet. */
  y: number;
  className: string;
};

/** The disc below a horizontal line: ground for a scene to stand on. */
export function RoundFloor({ y, className }: RoundFloorProps) {
  const half = Math.sqrt(R * R - (y - 200) ** 2);
  const [left, right] = [200 - half, 200 + half].map((x) => +x.toFixed(2));
  return (
    <path
      d={`M${left} ${y}H${right}A${R} ${R} 0 0 1 ${left} ${y}Z`}
      className={className}
    />
  );
}

const discClass = { maroon: "fill-maroon", plum: "fill-plum" } as const;

/**
 * A small picture in a round frame with a gold hairline, for short messages
 * (empty bag, not found, errors). Its flowers open once in view. Decorative.
 */
export function RoundScene({ tone, children, className }: RoundSceneProps) {
  return (
    <Bloom className={cn("w-40", className)}>
      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        focusable="false"
        data-tone={tone}
        className="block w-full"
      >
        <circle cx="200" cy="200" r={R} className={discClass[tone]} />
        {children}
        <circle
          cx="200"
          cy="200"
          r="186"
          strokeWidth={1}
          className="fill-none stroke-gold"
        />
      </svg>
    </Bloom>
  );
}
