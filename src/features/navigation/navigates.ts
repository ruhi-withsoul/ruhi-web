/**
 * Whether following `href` from `current` loads another page: same site,
 * and a different path or query. A jump to a #section, another site, a
 * mailto: or tel: link, or the page you are on, doesn't.
 */
export function navigates(href: string, current: string): boolean {
  let to: URL;
  let from: URL;
  try {
    from = new URL(current);
    to = new URL(href, from);
  } catch {
    return false;
  }
  if (to.origin !== from.origin) return false;
  return to.pathname + to.search !== from.pathname + from.search;
}
