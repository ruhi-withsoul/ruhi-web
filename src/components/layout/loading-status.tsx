import type { ReactNode } from "react";

type LoadingStatusProps = {
  /** Read out once by screen readers. */
  label?: string;
  /** The page-shaped skeleton; hidden from assistive tech. */
  children: ReactNode;
};

/**
 * Wraps a route's loading skeleton: one polite "Loading" for screen readers,
 * the placeholder shapes for everyone else.
 */
export function LoadingStatus({
  label = "Loading",
  children,
}: LoadingStatusProps) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}
