import type { ReactNode } from "react";
import { PageMessage } from "./page-message";

type ComingSoonProps = {
  eyebrow?: string;
  heading: string;
  children?: ReactNode;
  actions?: ReactNode;
};

/**
 * Placeholder for routes whose real content arrives in Phases 4–5: the
 * page's heading and a short, warm line. Keeps the URL scheme live now.
 */
export function ComingSoon({ children, ...props }: ComingSoonProps) {
  return (
    <PageMessage {...props}>
      {children ?? (
        <p>We are making this page with care. It will be ready soon.</p>
      )}
    </PageMessage>
  );
}
