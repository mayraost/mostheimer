// @vitest-environment node
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import {
  LEGACY_REDIRECTS,
  isLegacyRedirectSlug,
  resolveLegacyRedirect,
} from '@/lib/legacyRedirects';

/**
 * Plankopf route model: three retired pages answer with ONE permanent hop to
 * their successor. The table is the single source; the Proxy, the sitemap, the
 * purge registry and the Markdown route all read it.
 *
 * The Proxy is exercised with real `NextRequest`s. Its DB-backed snapshot
 * (`proxy-slug-cache`) is mocked: the legacy branch must answer BEFORE any slug
 * lookup, so the mock also proves the lookup is never reached.
 */
const slugStatus = vi.fn(async () => 'published' as const);
const projectStatus = vi.fn(async () => 'published' as const);

vi.mock('@/proxy-slug-cache', () => ({
  publishedSlugStatus: (...args: unknown[]) => slugStatus(...(args as [])),
  publishedProjectStatus: (...args: unknown[]) => projectStatus(...(args as [])),
}));

const { proxy } = await import('@/proxy');

function request(path: string, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest(new URL(path, 'http://localhost'), { headers });
}

describe('LEGACY_REDIRECTS table', () => {
  it('holds exactly the three retired slugs and their successors', () => {
    expect(LEGACY_REDIRECTS).toEqual({
      'case-studies': 'career#references',
      leadership: 'principles',
      'tech-radar': 'architecture',
    });
  });

  it('never points at another legacy slug (no chain, no loop)', () => {
    for (const target of Object.values(LEGACY_REDIRECTS)) {
      const slug = target.split('#')[0] ?? '';
      expect(isLegacyRedirectSlug(slug), `${target} must not redirect again`).toBe(false);
    }
  });

  it('recognises legacy slugs only exactly', () => {
    expect(isLegacyRedirectSlug('case-studies')).toBe(true);
    expect(isLegacyRedirectSlug('/leadership/')).toBe(true);
    expect(isLegacyRedirectSlug('case-studies-old')).toBe(false);
    expect(isLegacyRedirectSlug('career')).toBe(false);
    expect(isLegacyRedirectSlug('constructor')).toBe(false);
    expect(isLegacyRedirectSlug('')).toBe(false);
  });
});

describe('resolveLegacyRedirect', () => {
  it('keeps the locale prefix and appends the fragment', () => {
    expect(resolveLegacyRedirect('/de/case-studies')).toEqual({
      destination: '/de/career#references',
    });
    expect(resolveLegacyRedirect('/en/case-studies')).toEqual({
      destination: '/en/career#references',
    });
    expect(resolveLegacyRedirect('/de/leadership')).toEqual({ destination: '/de/principles' });
    expect(resolveLegacyRedirect('/en/tech-radar')).toEqual({ destination: '/en/architecture' });
  });

  it('ignores trailing slashes and keeps the query before the fragment', () => {
    expect(resolveLegacyRedirect('/de/case-studies/')).toEqual({
      destination: '/de/career#references',
    });
    expect(resolveLegacyRedirect('/de/case-studies?utm=x&a=1')).toEqual({
      destination: '/de/career?utm=x&a=1#references',
    });
    expect(resolveLegacyRedirect('/en/leadership/?a=1')).toEqual({
      destination: '/en/principles?a=1',
    });
  });

  it('uses the fallback locale for paths without a locale', () => {
    expect(resolveLegacyRedirect('/case-studies', 'de')).toEqual({
      destination: '/de/career#references',
    });
    expect(resolveLegacyRedirect('/tech-radar/', 'en')).toEqual({
      destination: '/en/architecture',
    });
    expect(resolveLegacyRedirect('/leadership')).toEqual({ destination: '/principles' });
  });

  it('returns null for everything else', () => {
    for (const path of [
      '/de',
      '/',
      '/de/career',
      '/de/principles',
      '/de/architecture',
      '/de/case-studies/x',
      '/de/case-studies-old',
      '/fr/case-studies',
      '/de/de/case-studies',
      '/api/case-studies',
    ]) {
      expect(resolveLegacyRedirect(path), path).toBeNull();
    }
  });
});

describe('proxy: legacy paths answer 301 before any other decision', () => {
  beforeEach(() => {
    slugStatus.mockClear();
    projectStatus.mockClear();
  });

  const cases: [string, Record<string, string>, string][] = [
    ['/de/case-studies', {}, 'http://localhost/de/career#references'],
    ['/en/case-studies', {}, 'http://localhost/en/career#references'],
    ['/de/leadership', {}, 'http://localhost/de/principles'],
    ['/en/tech-radar', {}, 'http://localhost/en/architecture'],
    ['/de/case-studies?ref=mail', {}, 'http://localhost/de/career?ref=mail#references'],
    ['/en/leadership/', {}, 'http://localhost/en/principles'],
    // Locale-less: straight to the negotiated locale, never via /en/case-studies.
    [
      '/case-studies',
      { 'accept-language': 'de-DE,de;q=0.9' },
      'http://localhost/de/career#references',
    ],
    ['/case-studies', { 'accept-language': 'en-US' }, 'http://localhost/en/career#references'],
    ['/tech-radar/?a=1', {}, 'http://localhost/en/architecture?a=1'],
    // Markdown negotiation must not rewrite a legacy path to its old content.
    ['/de/case-studies', { accept: 'text/markdown' }, 'http://localhost/de/career#references'],
  ];

  it.each(cases)('%s %j → 301 %s', async (path, headers, location) => {
    const response = await proxy(request(path, headers));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(location);
    expect(response.headers.get('x-middleware-rewrite')).toBeNull();
    expect(slugStatus).not.toHaveBeenCalled();
  });

  it('locale-less 301 is never cacheable (the target locale is negotiated)', async () => {
    for (const [path, headers] of [
      ['/case-studies', { 'accept-language': 'de-DE,de;q=0.9' }],
      ['/tech-radar/?a=1', {}],
    ] as const) {
      const response = await proxy(request(path, headers));
      expect(response.status, path).toBe(301);
      expect(response.headers.get('cache-control'), path).toBe('private, no-store');
      expect(response.headers.get('vary'), path).toContain('Accept-Language');
    }
  });

  it('locale-prefixed 301 stays cacheable (no private/no-store, no Accept-Language vary)', async () => {
    for (const path of ['/de/case-studies', '/en/leadership/']) {
      const response = await proxy(request(path, { 'accept-language': 'de' }));
      expect(response.status, path).toBe(301);
      expect(response.headers.get('cache-control') ?? '', path).not.toMatch(/private|no-store/);
      expect(response.headers.get('vary') ?? '', path).not.toMatch(/accept-language/i);
    }
  });

  it('the redirect target itself is not redirected again', async () => {
    for (const path of ['/de/career', '/en/principles', '/de/architecture']) {
      const response = await proxy(request(path));
      expect(response.status, path).not.toBe(301);
      expect(response.headers.get('location'), path).toBeNull();
    }
  });

  it('leaves /about and unknown paths to the existing model', async () => {
    const about = await proxy(request('/de/about'));
    expect(about.headers.get('location')).toBeNull();
    expect(about.status).toBe(200);

    const unknown = await proxy(request('/gibtsnicht', { 'accept-language': 'de' }));
    expect(unknown.status).toBe(307);
    expect(unknown.headers.get('location')).toBe('http://localhost/de/gibtsnicht');
  });
});
