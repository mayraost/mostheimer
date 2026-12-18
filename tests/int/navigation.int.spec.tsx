import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { DesktopNav } from '@/components/DesktopNav';
import {
  isContactNavLink,
  isLocaleRootNavLink,
  splitHeaderNavLinks,
} from '@/components/navLinkState';
import { COMMAND_ITEM_DEFINITIONS, getCommandItems } from '@/components/ui/commandItems';
import { LEGACY_REDIRECTS } from '@/lib/legacyRedirects';
import { COPY_KEYS } from '@/lib/translations';
import { navFixture, navFixtureEn } from '@/stories/fixtures/chrome';

/**
 * Navigation (Gate 2, Task 8): Desktop-Leiste mit abgesetztem „Austausch“,
 * Aktivzustand in `signal`, Palette im Plankopf-Routenmodell. Kein DB, kein
 * Browser — reine Funktionen und SSR-Markup.
 */

const legacySlugs = Object.keys(LEGACY_REDIRECTS);

/** The rows prod still serves until Gate 3 rewrites the `navigation` global. */
const legacyNav = [
  { id: 'a', label: 'Startseite', link: '/de' },
  { id: 'b', label: 'Leadership', link: '/de/leadership' },
  { id: 'c', label: 'Projekte', link: '/de/projects' },
  { id: 'd', label: 'Kontakt', link: '/de/contact' },
];

function renderNav(links: typeof navFixture, pathname: string | null, locale = 'de') {
  return renderToStaticMarkup(
    createElement(DesktopNav, { links, locale, pathname, label: 'Hauptnavigation' }),
  );
}

function parse(html: string): Document {
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
}

describe('splitHeaderNavLinks', () => {
  it('sets „Austausch“ apart by its target, not by its position', () => {
    const reordered = [navFixture[5], ...navFixture.slice(0, 5)];
    for (const links of [navFixture, reordered]) {
      const { topics, exchange } = splitHeaderNavLinks(links, 'de');
      expect(exchange?.link).toBe('/de/contact');
      expect(topics.map((link) => link.link)).toEqual([
        '/de/architecture',
        '/de/principles',
        '/de/career',
        '/de/projects',
      ]);
    }
  });

  it('drops the locale root (the lockup is the home link)', () => {
    expect(isLocaleRootNavLink('/de/', 'de')).toBe(true);
    expect(splitHeaderNavLinks(navFixtureEn, 'en').topics.map((link) => link.link)).not.toContain(
      '/en',
    );
  });

  it('matches the contact path with slash, query or hash, only for the own locale', () => {
    expect(isContactNavLink('/de/contact/', 'de')).toBe(true);
    expect(isContactNavLink('/de/contact?x=1#mail', 'de')).toBe(true);
    expect(isContactNavLink('/en/contact', 'de')).toBe(false);
    expect(isContactNavLink('/de/contact-us', 'de')).toBe(false);
  });

  it('drops unsafe targets and keeps only the first contact link', () => {
    const { topics, exchange } = splitHeaderNavLinks(
      [
        { label: 'X', link: 'javascript:alert(1)' },
        { label: 'Austausch', link: '/de/contact' },
        { label: 'Noch mal', link: '/de/contact#mail' },
      ],
      'de',
    );
    expect(topics).toEqual([]);
    expect(exchange?.label).toBe('Austausch');
  });

  it('survives legacy and empty rows', () => {
    expect(splitHeaderNavLinks([], 'de')).toEqual({ topics: [], exchange: null });
    const { topics, exchange } = splitHeaderNavLinks(legacyNav, 'de');
    expect(topics.map((link) => link.label)).toEqual(['Leadership', 'Projekte']);
    expect(exchange?.label).toBe('Kontakt');
  });
});

describe('DesktopNav (header bar)', () => {
  it('renders the topics and the set-apart exchange group behind a hairline', () => {
    const doc = parse(renderNav(navFixture, '/de'));
    const nav = doc.querySelector('nav');
    expect(nav?.getAttribute('aria-label')).toBe('Hauptnavigation');
    const items = [...doc.querySelectorAll('nav > ul > li')];
    expect(items).toHaveLength(5);
    const exchange = items.at(-1);
    expect(exchange?.getAttribute('data-nav-exchange')).toBe('true');
    expect(exchange?.className).toContain('border-l');
    expect(exchange?.className).toContain('border-line');
    expect(exchange?.querySelector('a')?.getAttribute('href')).toBe('/de/contact');
    // Topics never carry the exchange marker.
    expect(items.slice(0, 4).every((li) => !li.hasAttribute('data-nav-exchange'))).toBe(true);
  });

  it('marks the active entry with aria-current, a signal underline and weight', () => {
    const doc = parse(renderNav(navFixture, '/de/principles'));
    const current = [...doc.querySelectorAll('a[aria-current="page"]')];
    expect(current).toHaveLength(1);
    const active = current[0];
    expect(active.getAttribute('href')).toBe('/de/principles');
    expect(active.className).toContain('border-b-2');
    expect(active.className).toContain('border-signal');
    // Non-colour cue: the active entry is semibold, the others are not.
    expect(active.className).toContain('font-semibold');
    const inactive = doc.querySelector('a[href="/de/career"]');
    expect(inactive?.className).toContain('border-transparent');
    expect(inactive?.className).not.toContain('font-semibold');
    expect(inactive?.hasAttribute('aria-current')).toBe(false);
  });

  it('keeps a section active on nested routes and marks the exchange link too', () => {
    const nested = parse(renderNav(navFixture, '/de/projects/plankopf'));
    expect(nested.querySelector('a[aria-current="page"]')?.getAttribute('href')).toBe(
      '/de/projects',
    );
    const contact = parse(renderNav(navFixture, '/de/contact'));
    expect(contact.querySelector('[data-nav-exchange] a')?.getAttribute('aria-current')).toBe(
      'page',
    );
  });

  it('marks nothing on the home page and reserves the bold width', () => {
    const doc = parse(renderNav(navFixture, '/de'));
    expect(doc.querySelector('[aria-current]')).toBeNull();
    // Hidden semibold copy reserves the width (no wobble when the state flips).
    const reserve = doc.querySelector('a span[aria-hidden="true"]');
    expect(reserve?.className).toContain('font-semibold');
    expect(reserve?.className).toContain('invisible');
  });

  it('renders nothing (no empty landmark) without usable links', () => {
    expect(renderNav([], '/de')).toBe('');
    expect(renderNav([{ label: 'Start', link: '/de' }], '/de')).toBe('');
  });

  it('renders legacy rows without crashing and without a hairline when no topic is left', () => {
    expect(parse(renderNav(legacyNav, '/de/leadership')).querySelectorAll('li')).toHaveLength(3);
    const onlyContact = parse(renderNav([{ label: 'Kontakt', link: '/de/contact' }], '/de'));
    expect(onlyContact.querySelector('[data-nav-exchange]')?.className).not.toContain('border-l');
  });
});

describe('Header wiring (one focusable copy per breakpoint)', () => {
  const header = readFileSync(resolve(__dirname, '../../src/components/Header.tsx'), 'utf8');

  it('shows the desktop bar from xl and the burger only below it', () => {
    expect(header).toMatch(/<DesktopNav[\s\S]*?className="ml-auto hidden xl:block"/);
    expect(header).toContain('${iconButtonClass} xl:hidden');
    expect(header).toContain('className="hidden items-center gap-2 xl:flex"');
  });
});

describe('command palette structure', () => {
  const pages = COMMAND_ITEM_DEFINITIONS.filter((item) => item.group === 'pages');

  it('lists the pages in menu order', () => {
    expect(pages.map((item) => item.id)).toEqual([
      'home',
      'architecture',
      'principles',
      'career',
      'projects',
      'contact',
      'impressum',
      'settings',
    ]);
    expect(pages.find((item) => item.id === 'architecture')?.href).toBe('/architecture');
    expect(pages.find((item) => item.id === 'principles')?.href).toBe('/principles');
  });

  it('has no retired slug as id or target', () => {
    for (const item of COMMAND_ITEM_DEFINITIONS) {
      expect(legacySlugs).not.toContain(item.id);
      expect(legacySlugs).not.toContain(item.href.replace(/^\//, ''));
    }
  });

  it('keeps the Plankopf entries without CMS rows (registry seed)', () => {
    const items = getCommandItems({ copy: [] }, 'de');
    expect(items.map((item) => item.id)).toEqual(['architecture', 'principles']);
    expect(items[0].label).toBe(COPY_KEYS['commandItems.architecture.label']);
    expect(items[0].keywords).toContain('systemkarte');
    expect(items[1].label).toBe(COPY_KEYS['commandItems.principles.label']);
  });

  it('prefers the CMS row over the seed and drops entries without any label', () => {
    const items = getCommandItems(
      {
        copy: [
          { key: 'commandItems.home.label', text: 'Start' },
          { key: 'commandItems.architecture.label', text: 'Systemkarte' },
          { key: 'commandItems.architecture.keywords', text: 'schichten, layers' },
          { key: 'commandItems.contact.label', text: 'Austausch' },
        ],
      },
      'de',
    );
    expect(items.map((item) => [item.id, item.label])).toEqual([
      ['home', 'Start'],
      ['architecture', 'Systemkarte'],
      ['principles', 'Principles'],
      ['contact', 'Austausch'],
    ]);
    expect(items[1].keywords).toEqual(['schichten', 'layers']);
  });
});

describe('Plankopf guard for the navigation files', () => {
  const files = [
    'src/components/Header.tsx',
    'src/components/DesktopNav.tsx',
    'src/components/MobileNavPortal.tsx',
    'src/components/Footer.tsx',
    'src/components/navLinkState.ts',
    'src/components/ui/CommandPalette.tsx',
    'src/components/ui/commandItems.ts',
  ];

  it.each(files)('%s uses no legacy decoration', (file) => {
    const source = readFileSync(resolve(__dirname, '../..', file), 'utf8');
    expect(source).not.toMatch(/emerald|cyan|rounded|shadow|backdrop-blur|rgba\(/);
  });
});
