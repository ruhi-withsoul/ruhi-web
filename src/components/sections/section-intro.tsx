import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { cn } from "@/lib/utils/cn";

type SectionIntroProps = {
  eyebrow?: string | null;
  heading: string;
  headingId: string;
  /** e.g. a "View all" link, beside the heading on wider screens. */
  action?: ReactNode;
  align?: "start" | "center";
  className?: string;
};

/** Eyebrow + h2 at the top of a section, with an optional action. */
export function SectionIntro({
  eyebrow,
  heading,
  headingId,
  action,
  align = "start",
  className,
}: SectionIntroProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end gap-x-8 gap-y-4",
        align === "center"
          ? "flex-col items-center text-center"
          : "justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
        <Heading as="h2" id={headingId}>
          {heading}
        </Heading>
      </div>
      {action}
    </div>
  );
}
