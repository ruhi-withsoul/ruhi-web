/**
 * With cacheComponents, generateStaticParams must return at least one
 * entry or the build fails. When the CMS has none yet (a fresh space),
 * prerender one placeholder instead; its page simply 404s.
 */
export const PLACEHOLDER_SLUG = "__none__";

export function atLeastOne<T>(params: T[], placeholder: T): T[] {
  return params.length > 0 ? params : [placeholder];
}
