import { safeHrefOrNull } from '@/lib/safeHref';

/**
 * Active-state detection for navigation links.
 *
 * CMS links are always locale-prefixed absolute paths (`/de/principles`), while
 * `usePathname()` returns the same shape without query/hash. Rules:
 *
 * - Only locale-prefixed paths can be active. Hash and external targets never
 *   are: `#architektur` is an in-page jump, `https://…` belongs to another
 *   document (the drawer must not claim that page is open here). The same
 *   holds for `#references` (target of the `/case-studies` 301).
 * - Trailing slashes are ignored so `/de/principles/` matches `/de/principles`.
 * - The locale root (`/de`) matches exactly — otherwise it would light up on
 *   every sub-page. Sub-pages match exactly or as a path prefix
 *   (`/de/principles/foo`), so nested routes keep their section highlighted.
 * - Query strings in the CMS link (`?x=1`) are dropped for the comparison.
 */
export function isActiveNavLink(href: string, pathname: string | null): boolean {
  if (!pathname) return false;

  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith('#') || /^[a-z][a-z\d+.-]*:/i.test(trimmed)) return false;

  const strip = (value: string) =>
    value.replace(/\?.*$/, '').replace(/#.*$/, '').replace(/\/+$/, '');
  const target = strip(trimmed);
  const current = strip(pathname);

  if (!target.startsWith('/')) return false;
  // `/de` (and any single-segment path) is exact-only.
  if (target.split('/').filter(Boolean).length < 2) return current === target;

  return current === target || current.startsWith(`${target}/`);
}

/** Path part of a link (no query, no hash, no trailing slash). */
function linkPath(href: string): string {
  return href.trim().replace(/\?.*$/, '').replace(/#.*$/, '').replace(/\/+$/, '');
}

/**
 * „Austausch“ is recognised by its TARGET (`/<locale>/contact`), never by its
 * position in the CMS array: an editor reordering `headerLinks` must not turn a
 * topic into the set-apart destination or vice versa.
 */
export function isContactNavLink(href: string, locale: string): boolean {
  return linkPath(href) === `/${locale}/contact`;
}

/** The locale root (`/de`) — the brand lockup already links there. */
export function isLocaleRootNavLink(href: string, locale: string): boolean {
  return linkPath(href) === `/${locale}`;
}

/**
 * Splits the CMS header links for the desktop bar: the topics on the left and
 * the set-apart „Austausch“ (contact) on the right.
 *
 * - Links with an unsafe target are dropped (same `safeHrefOrNull` rule as the
 *   drawer and the footer).
 * - The locale root is dropped: the lockup is the home link, a second „Start“
 *   entry in the same bar would be a duplicate destination.
 * - Only the first contact link becomes `exchange`; duplicates are dropped
 *   instead of rendering a second set-apart group.
 * - Missing or legacy rows simply yield fewer topics or no `exchange` — the
 *   bar never renders an empty element for them.
 */
export function splitHeaderNavLinks<T extends { link: string }>(
  links: readonly T[],
  locale: string,
): { topics: T[]; exchange: T | null } {
  const topics: T[] = [];
  let exchange: T | null = null;
  for (const link of links) {
    if (!safeHrefOrNull(link.link)) continue;
    if (isLocaleRootNavLink(link.link, locale)) continue;
    if (isContactNavLink(link.link, locale)) {
      exchange ??= link;
      continue;
    }
    topics.push(link);
  }
  return { topics, exchange };
}
