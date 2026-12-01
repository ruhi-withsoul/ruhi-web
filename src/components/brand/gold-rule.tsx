import { cn } from "@/lib/utils/cn";
import { Sparkle } from "./sparkle";

type GoldRuleProps = {
  /** `sparkle`: line — sparkle — line, as on the brand board. */
  variant?: "plain" | "sparkle";
  className?: string;
};

/** A 1px gold hairline. Decorative: use headings for structure. */
export function GoldRule({ variant = "plain", className }: GoldRuleProps) {
  if (variant === "plain") {
    return (
      <div
        aria-hidden="true"
        className={cn("h-px w-full bg-(--rule)", className)}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn("flex w-full items-center gap-3", className)}
    >
      <span className="h-px flex-1 bg-(--rule)" />
      <Sparkle size={14} className="text-(--rule)" />
      <span className="h-px flex-1 bg-(--rule)" />
    </div>
  );
}
