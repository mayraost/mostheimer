// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { LEGACY_REDIRECTS } from '@/lib/legacyRedirects';
import { LLMS_PAGE_SLUGS, LLMS_TXT } from '@/cms/aeo/llmsTxt';
import { CACHE_TAGS } from '@/cms/cache/frontend/constants';
import {
  edgePurgePathsForTag,
  registerPageSlugs,
  registeredPageSlugs,
} from '@/cms/cache/frontend/revalidate';
import { isActiveNavLink } from '@/components/navLinkState';

/**
 * Every URL list the site emits follows the Plankopf route model: the retired
 * slugs (`LEGACY_REDIRECTS`) never appear as their own URL, the new pages do.
 * The CMS reads are mocked — the old documents still exist until Gate 3/4, so
 * the mock deliberately returns them.
 */
const LEGACY = Object.keys(LEGACY_REDIRECTS);

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  connection: async () => undefined,
}));

const CMS_PAGES = [
  'home',
  'architecture',
  'principles',
  'career',
  'projects',
  'contact',
  'imprint',
  'privacy',
  ...LEGACY,
].map((slug) => ({ slug, updatedAt: '2026-12-18T00:00:00.000Z' }));

vi.mock('@/cms/cache/frontend/frontendCache', () => ({
  getCachedAllPages: async () => CMS_PAGES,
  getCachedAllProjects: async () => [],
  getCachedPageBySlug: async () => {
    throw new Error('a legacy path must never read its old CMS page');
  },
  getCachedProjectBySlug: async () => null,
}));

const legacyUrl = new RegExp(`/(de|en)/(${LEGACY.join('|')})(?![a-z-])`);

describe('sitemap', () => {
  it('lists the new pages and never a legacy slug or /about', async () => {
    const { default: sitemap } = await import('@/app/sitemap');
    const urls = (await sitemap()).map((entry) => new URL(entry.url).pathname);

    for (const locale of ['de', 'en']) {
      for (const path of ['', '/architecture', '/principles', '/career', '/impressum']) {
        expect(urls).toContain(`/${locale}${path}`);
      }
    }
    for (const url of urls) {
      expect(url).not.toMatch(legacyUrl);
      expect(url).not.toMatch(/\/about$/);
    }
  });
});

describe('llms.txt', () => {
  it('pins the fixed page index', () => {
    expect([...LLMS_PAGE_SLUGS]).toEqual([
      'home',
      'architecture',
      'principles',
      'career',
      'projects',
      'contact',
      'impressum',
      'privacy',
    ]);
  });

  it('links every index page in both locales and no legacy slug', () => {
    for (const slug of LLMS_PAGE_SLUGS) {
      for (const locale of ['de', 'en']) {
        const path = slug === 'home' ? `/${locale}` : `/${locale}/${slug}`;
        expect(LLMS_TXT).toContain(`(https://mostheimer.de${path})`);
      }
    }
    expect(LLMS_TXT).not.toMatch(legacyUrl);
    expect(LLMS_TXT).not.toMatch(/\]\(https:\/\/mostheimer\.de\/(de|en)\/about\)/);
  });
});

describe('purge / route registry', () => {
  it('never registers or purges a legacy slug', () => {
    registerPageSlugs(CMS_PAGES.map((page) => page.slug));
    for (const slug of LEGACY) expect(registeredPageSlugs()).not.toContain(slug);
    expect(registeredPageSlugs()).toEqual(expect.arrayContaining(['architecture', 'principles']));

    const paths = edgePurgePathsForTag(
      CACHE_TAGS.pages,
      CMS_PAGES.map((page) => page.slug),
    );
    expect(paths).toEqual(expect.arrayContaining(['/de/architecture', '/en/principles']));
    for (const path of paths) expect(path).not.toMatch(legacyUrl);

    for (const slug of LEGACY) {
      expect(edgePurgePathsForTag(CACHE_TAGS.pageByPath(slug))).toEqual([]);
    }
  });
});

describe('markdown route', () => {
  it('answers a legacy path with the same 301, never the old content', async () => {
    const { GET } = await import('@/app/api/agent/markdown/[[...slug]]/route');
    const response = await GET(
      new Request('http://localhost/api/agent/markdown/de/case-studies?a=1'),
      {
        params: Promise.resolve({ slug: ['de', 'case-studies'] }),
      },
    );
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('/de/career?a=1#references');

    const leadership = await GET(new Request('http://localhost/api/agent/markdown/en/leadership'), {
      params: Promise.resolve({ slug: ['en', 'leadership'] }),
    });
    expect(leadership.status).toBe(301);
    expect(leadership.headers.get('location')).toBe('/en/principles');
  });

  it('keeps the 404 pointers', async () => {
    const { GET } = await import('@/app/api/agent/markdown/[[...slug]]/route');
    const response = await GET(new Request('http://localhost/api/agent/markdown/fr/x'), {
      params: Promise.resolve({ slug: ['fr', 'x'] }),
    });
    expect(response.status).toBe(404);
    const body = await response.text();
    for (const pointer of ['/llms.txt', '/sitemap.xml', '/docs', '/openapi.json']) {
      expect(body).toContain(pointer);
    }
  });
});

describe('active navigation state', () => {
  it('treats the new pages like any sub-page and anchors as never active', () => {
    expect(isActiveNavLink('/de/principles', '/de/principles')).toBe(true);
    expect(isActiveNavLink('/en/architecture', '/en/architecture')).toBe(true);
    expect(isActiveNavLink('/de/architecture', '/de/principles')).toBe(false);
    expect(isActiveNavLink('#references', '/de/career')).toBe(false);
  });
});
