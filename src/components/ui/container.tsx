import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const widths = {
  narrow: "max-w-2xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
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
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        widths[width],
        className,
      )}
      {...props}
    />
  );
}
