/**
 * Retired page slugs of the Plankopf route model and their successors.
 *
 * THE one table (client-safe, no imports): the Proxy answers each entry with a
 * single permanent redirect (301), and every URL list the site emits — sitemap,
 * `llms.txt`, purge/route registry, Markdown route — drops these slugs, even
 * while the old CMS page still exists (Gate 3/4 removes the documents).
 *
 * Keys are slugs without locale; values are the successor slug with an optional
 * fragment. A value must never be a key again (no chain, no loop — pinned by
 * `tests/int/legacy-redirects.int.spec.ts`).
 */
export const LEGACY_REDIRECTS = {
  'case-studies': 'career#references',
  leadership: 'principles',
  'tech-radar': 'architecture',
} as const satisfies Readonly<Record<string, string>>;

export type LegacyRedirectSlug = keyof typeof LEGACY_REDIRECTS;

const LOCALE_PREFIX = /^\/(de|en)(?=\/|$)/;

function stripSlashes(value: string): string {
  return value.replace(/^\/+|\/+$/g, '');
}

/** True when `slug` (with or without surrounding slashes) is a retired slug. */
export function isLegacyRedirectSlug(slug: string): slug is LegacyRedirectSlug {
  return Object.hasOwn(LEGACY_REDIRECTS, stripSlashes(slug));
}

/**
 * Redirect target of a request path, or `null` when the path is not a retired
 * page.
 *
 * - `/de/case-studies` → `/de/career#references` (locale prefix kept);
 * - trailing slashes are ignored (`/de/leadership/` → `/de/principles`);
 * - a query is kept and placed BEFORE the fragment
 *   (`/de/case-studies?a=1` → `/de/career?a=1#references`);
 * - a path without locale uses `fallbackLocale` (the Proxy passes its
 *   Accept-Language decision), so `/case-studies` goes straight to
 *   `/de/career#references` instead of hopping via `/de/case-studies`.
 *   Without a fallback the destination stays locale-less.
 *
 * Only the exact one-segment slug matches: `/de/case-studies/x` and
 * `/de/case-studies-old` stay ordinary (unknown) paths.
 */
export function resolveLegacyRedirect(
  pathname: string,
  fallbackLocale?: 'de' | 'en',
): { destination: string } | null {
  const queryIndex = pathname.search(/[?#]/);
  const path = queryIndex === -1 ? pathname : pathname.slice(0, queryIndex);
  const query =
    queryIndex !== -1 && pathname[queryIndex] === '?'
      ? (pathname.slice(queryIndex).split('#', 1)[0] ?? '')
      : '';

  const localeMatch = LOCALE_PREFIX.exec(path);
  const locale = localeMatch?.[1] ?? fallbackLocale;
  const rest = localeMatch ? path.slice(localeMatch[0].length) : path;
  if (!rest.startsWith('/')) return null;

  const slug = stripSlashes(rest);
  if (!isLegacyRedirectSlug(slug)) return null;

  const [targetSlug, fragment] = LEGACY_REDIRECTS[slug].split('#');
  const prefix = locale ? `/${locale}` : '';
  const search = query.length > 1 ? query : '';
  return {
    destination: `${prefix}/${targetSlug}${search}${fragment ? `#${fragment}` : ''}`,
  };
}
