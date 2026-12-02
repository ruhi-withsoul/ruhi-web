import { Bloom } from "@/components/motion/bloom";
import { cn } from "@/lib/utils/cn";
import { Botanical } from "./botanical/botanical";

type RoundBotanicalProps = { index: number; className?: string };

/** A flowering plant in a round plum frame, for short messages. Decorative. */
export function RoundBotanical({ index, className }: RoundBotanicalProps) {
  return (
    <div
      data-tone="plum"
      className={cn(
        "relative aspect-square w-40 overflow-hidden rounded-full bg-(--bg)",
        className,
      )}
    >
      <Bloom className="absolute inset-x-6 top-6 bottom-0">
        <Botanical index={index} className="size-full" />
      </Bloom>
      <span
        aria-hidden="true"
        className="absolute inset-[3%] rounded-full border border-(--rule)"
      />
    </div>
  );
}
