import { CircleAlert, Clock } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { dueLabel, type Due } from "./due";

/** "Overdue by 2 days" / "Needed tomorrow", with an icon; overdue is bolder. */
export function DueNote({ due, className }: { due: Due; className?: string }) {
  const Icon = due.kind === "overdue" ? CircleAlert : Clock;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-(--accent-text)",
        due.kind === "overdue" ? "font-bold" : "font-semibold",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-[1em] shrink-0" />
      {dueLabel(due)}
    </span>
  );
}
