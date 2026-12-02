import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const widths = {
  narrow: "max-w-2xl",
  default: "max-w-[96rem]",
} as const;

type ContainerProps = ComponentPropsWithoutRef<"div"> & {
  width?: keyof typeof widths;
};

/** Centres content with the page gutter (16px on mobile, wider above). */
export function Container({
  width = "default",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8 xl:px-12",
        widths[width],
        className,
      )}
      {...props}
    />
  );
}
