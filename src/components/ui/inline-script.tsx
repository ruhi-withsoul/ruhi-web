/**
 * A script that runs while the HTML is parsed, before first paint, to
 * correct server HTML from client-only state (e.g. sessionStorage).
 * On the client it renders as inert text/plain so React doesn't warn
 * about rendering scripts; suppressHydrationWarning covers the type swap.
 * See Next's "Preventing flash before hydration" guide.
 */
export function InlineScript({ code }: { code: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
