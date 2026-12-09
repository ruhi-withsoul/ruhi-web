import type { ReactNode } from "react";
import { Heading } from "@/components/ui/heading";

/**
 * A step's heading and a line under it. Focus moves to the heading on
 * every step change (tabIndex -1: focusable by script, not by Tab).
 */
export function StepHeading({
  id,
  children,
  intro,
}: {
  id: string;
  children: ReactNode;
  intro: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Heading
        as="h2"
        size="h3"
        id={id}
        tabIndex={-1}
        className="scroll-mt-28 focus:outline-none focus-visible:outline-2"
      >
        {children}
      </Heading>
      <p>{intro}</p>
    </div>
  );
}
