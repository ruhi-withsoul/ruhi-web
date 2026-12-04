import type { CSSProperties } from "react";
import { cn } from "@/lib/utils/cn";
import { petalPath } from "./petal-path";

type PetalProps = {
  length: number;
  /** Half the width, roughly. */
  width: number;
  /** Degrees from upright. */
  turn?: number;
  /** Ms to wait before opening, inside a <Bloom>. */
  wait?: number;
  /** Fill, and a stroke in the ground colour for the gap between petals. */
  className?: string;
};

/**
 * One petal or leaf, turned about its base. The `.petal` rule in globals.css
 * takes over the turn, so it can open when the <Bloom> around it does.
 */
export function Petal({
  length,
  width,
  turn = 0,
  wait = 0,
  className,
}: PetalProps) {
  return (
    <path
      d={petalPath(length, width)}
      strokeWidth={1.5}
      transform={`rotate(${turn})`}
      style={{ "--turn": `${turn}deg`, "--wait": `${wait}ms` } as CSSProperties}
      className={cn("petal", className)}
    />
  );
}
