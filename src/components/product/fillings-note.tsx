import { fillingsText } from "@/lib/fillings";
import { cn } from "@/lib/utils/cn";

type FillingsNoteProps = {
  fillings: readonly { name: string; qty: number }[] | null;
  className?: string;
};

/**
 * What went in a fill-your-own line, under its name: "With 2 × Roasted
 * cashews, Dates". Nothing for other lines. For the bag, the desk and
 * "Your orders".
 */
export function FillingsNote({ fillings, className }: FillingsNoteProps) {
  if (!fillings?.length) return null;
  return (
    <span className={cn("block text-small", className)} data-fillings="">
      With {fillingsText(fillings)}
    </span>
  );
}
