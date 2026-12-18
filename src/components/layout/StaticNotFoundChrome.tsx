import type { ReactNode } from 'react';
import Link from 'next/link';

import { LogoLockupMark } from '@/components/brand/LogoLockupMark';

/**
 * Constant navigation/footer for the 404 document — the real Header/Footer read
 * the navigation + translations globals, which would make the boundary
 * DB-dependent, and a 404 has to survive exactly those failures.
 *
 * ---------------------------------------------------------------------------
 * DOCUMENTED EXCEPTION to the "no hardcoded copy" rule (AGENTS.md, 08.11.2026)
 * ---------------------------------------------------------------------------
 * This module is the only place where visible strings stay in code, and it is
 * deliberate: it renders the LAST-RESORT 404 documents
 * (`src/app/(frontend)/not-found.tsx`), which Next emits when the app shell
 * failed. Reading the translations global
 * here would turn "route not found" into "500 when the DB is down" — exactly
 * the scenario this file exists for.
 *
 * Consequence: the two locale tables below must be kept in sync by hand with
 * the `navigation` and `chrome` globals. Everyday chrome never renders from
 * here; the live site uses `Header`/`Footer` (CMS-driven).
 *
 * Copy exists in EN and DE; the route slugs are the same in both locales, so one
 * table serves both. Styling uses the same Tailwind classes/design tokens as the
 * real chrome, so the critical subset generated from globals.css covers it.
 *
 * Links are <Link> only to satisfy the ESLint rule; the markup stays plain
 * anchors (`<a href>`), so they also work without client JS.
 */
// Plankopf route model. The retired slugs (`LEGACY_REDIRECTS`) are 301s and
// must not be linked from here; final labels follow the main navigation.
const NAV = [
  { key: 'home', href: '' },
  { key: 'architecture', href: '/architecture' },
  { key: 'principles', href: '/principles' },
  { key: 'career', href: '/career' },
  { key: 'projects', href: '/projects' },
  { key: 'contact', href: '/contact' },
] as const;

const LEGAL = [
  { key: 'imprint', href: '/impressum' },
  { key: 'privacy', href: '/privacy' },
] as const;

const COPY = {
  en: {
    nav: {
      home: 'Home',
      architecture: 'System map',
      principles: 'Principles',
      career: 'Career',
      projects: 'Projects',
      contact: 'Contact',
    },
    legal: { imprint: 'Imprint', privacy: 'Privacy' },
    navLabel: 'Main',
    legalLabel: 'Legal',
    switchTo: 'DE',
    switchHref: '/de',
    switchLang: 'de',
    claim: 'Web & Application Architect',
    rights: '© Mayra Ostheimer · All rights reserved',
  },
  de: {
    nav: {
      home: 'Start',
      architecture: 'Systemkarte',
      principles: 'Arbeitsweise',
      career: 'Werdegang',
      projects: 'Projekte',
      contact: 'Austausch',
    },
    legal: { imprint: 'Impressum', privacy: 'Datenschutz' },
    navLabel: 'Hauptnavigation',
    legalLabel: 'Rechtliches',
    switchTo: 'EN',
    switchHref: '/en',
    switchLang: 'en',
    claim: 'Web & Application Architect',
    rights: '© Mayra Ostheimer · Alle Rechte vorbehalten',
  },
} as const;

type ChromeLocale = keyof typeof COPY;

/** Static header: brand mark, site links, language switch. */
export function StaticHeader({ locale = 'en' }: { locale?: ChromeLocale }) {
  const copy = COPY[locale];
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 md:px-8">
        <Link href={`/${locale}`} className="flex items-center gap-3">
          <LogoLockupMark title="" className="h-7 w-auto shrink-0 text-foreground sm:h-8" />
          <span className="mono-label hidden text-primary lg:inline">{'//'} dev</span>
          <span className="sr-only">mayra ostheimer</span>
        </Link>
        <nav aria-label={copy.navLabel}>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {NAV.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${locale}${item.href}`}
                  className="mono-label text-muted-foreground hover:text-primary"
                >
                  {copy.nav[item.key]}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={copy.switchHref}
                hrefLang={copy.switchLang}
                className="mono-label text-muted-foreground hover:text-primary"
              >
                {copy.switchTo}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

/** Static footer: claim line, legal links, copyright. */
export function StaticFooter({ locale = 'en' }: { locale?: ChromeLocale }) {
  const copy = COPY[locale];

  return (
    <footer className="mt-auto w-full border-t border-border bg-surface/40">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="mono-label text-muted-foreground">
          Mayra Ostheimer <span className="text-primary">/</span> {copy.claim}
        </p>
        <nav aria-label={copy.legalLabel}>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {LEGAL.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${locale}${item.href}`}
                  className="mono-label text-muted-foreground hover:text-primary"
                >
                  {copy.legal[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
          <p className="mono-label text-muted-foreground">{copy.rights}</p>
          <p className="mono-label text-muted-foreground">
            Next.js 16 <span className="text-primary">/</span> Payload 4{' '}
            <span className="text-primary">/</span> Postgres
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Page column around the global 404 content (same structure as SiteChrome).
 *
 * `locale` switches the language of the static nav/footer copy; the links stay
 * on the EN routes on purpose (`/de` for the language switch), because this
 * chrome is constant and must not read the navigation global.
 */
export function StaticNotFoundChrome({
  children,
  locale = 'en',
}: {
  children: ReactNode;
  locale?: 'de' | 'en';
}) {
  return (
    // `critical-fonts` carries the font tokens as a body-decoration class on the
    // column: the error document has no <body> class of its own, and the
    // next/font hashes are build-generated (see scripts/generate-404-critical-css.ts).
    <div className="critical-fonts flex min-h-page flex-col">
      <StaticHeader locale={locale} />
      <main id="main-content" tabIndex={-1} className="flex-1 px-4 md:px-8">
        {children}
      </main>
      <StaticFooter locale={locale} />
    </div>
  );
}
