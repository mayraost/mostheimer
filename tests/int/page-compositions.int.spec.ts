import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { needsPageTitleHeading } from '@/components/layout/PageTitleHeader';
import { PageComposition } from '@/stories/compositions/PageComposition';
import { heroHome } from '@/stories/fixtures/blocksA';
import { contactPage, plankopfPages, plankopfPageTitles } from '@/stories/fixtures/plankopf';

/**
 * Seiten-Kompositionen (Gate 2, Task 10): jede Plankopf-Seite hat genau EINE
 * H1 — die Startseite über `planHero`, Unterseiten über den CMS-Seitentitel
 * (`PageTitleHeader`, dieselbe Komponente wie die öffentliche Seite). Kein DB,
 * kein Netz: reines Server-Rendering.
 */

const LOCALES: FrontendLocale[] = ['de', 'en'];
const ROOT = resolve(process.cwd());

function h1Count(html: string): number {
  return (html.match(/<h1[\s>]/g) ?? []).length;
}

describe('needsPageTitleHeading', () => {
  it('Seiten mit hero/planHero tragen ihre H1 selbst', () => {
    expect(needsPageTitleHeading([heroHome])).toBe(false);
    expect(needsPageTitleHeading(plankopfPages.start.de)).toBe(false);
    expect(needsPageTitleHeading(plankopfPages.startWithPortrait.en)).toBe(false);
  });

  it('Unterseiten ohne Einstiegsblock brauchen den Seitentitel', () => {
    for (const key of ['architecture', 'principles', 'career', 'contact'] as const) {
      expect(needsPageTitleHeading(plankopfPages[key].de)).toBe(true);
    }
  });

  it('die öffentliche Seite nutzt dieselbe Regel (kein zweites H1 neben planHero)', () => {
    const page = readFileSync(
      join(ROOT, 'src/app/(frontend)/[locale]/[[...slug]]/page.tsx'),
      'utf8',
    );
    expect(page).toContain('needsPageTitleHeading(layout)');
    expect(page).toContain('<PageTitleHeader');
    expect(page).not.toMatch(/heroIndex === -1 && \(/);
  });
});

describe('PageComposition: genau eine H1 je Seite', () => {
  it.each(LOCALES)(
    '%s: Startseite (mit/ohne Porträt) — H1 aus planHero, Titel ignoriert',
    (locale) => {
      for (const blocks of [plankopfPages.start[locale], plankopfPages.startWithPortrait[locale]]) {
        const html = renderToStaticMarkup(
          createElement(PageComposition, { blocks, variant: 'home', locale, title: 'Home' }),
        );
        expect(h1Count(html)).toBe(1);
        expect(html).not.toContain('>Home</h1>');
      }
    },
  );

  it.each(LOCALES)('%s: Unterseiten — H1 = Seitentitel', (locale) => {
    for (const key of ['architecture', 'principles', 'career', 'contact'] as const) {
      const title = plankopfPageTitles[key][locale];
      const html = renderToStaticMarkup(
        createElement(PageComposition, {
          blocks: plankopfPages[key][locale],
          variant: 'compact',
          locale,
          title,
        }),
      );
      expect(h1Count(html), key).toBe(1);
      expect(html).toContain(`>${title}</h1>`);
    }
  });

  it.each(LOCALES)('%s: Career trägt genau einmal #references', (locale) => {
    const html = renderToStaticMarkup(
      createElement(PageComposition, {
        blocks: plankopfPages.career[locale],
        variant: 'compact',
        locale,
      }),
    );
    expect(html.match(/id="references"/g)).toHaveLength(1);
  });
});

describe('Kontaktseite: nur Attrappen-Kontaktdaten', () => {
  it.each(LOCALES)('%s: Mail/Telefon/Adresse sind Platzhalter', (locale) => {
    const text = JSON.stringify(contactPage[locale]);
    for (const mail of text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) ?? []) {
      expect(mail).toMatch(/@example\.com$/);
    }
    for (const phone of text.match(/\+\d[\d\s]{6,}\d/g) ?? []) {
      expect(phone.replace(/\D/g, '').slice(2)).toMatch(/^0+$/);
    }
    expect(text).toContain('mail@example.com');
    expect(text).toContain('Musterstraße 1, 00000 Musterstadt');
    expect(text).not.toMatch(/hire me|freelance/i);
  });
});

describe('Composition-Stories', () => {
  const dir = join(ROOT, 'src/stories/compositions');
  const stories = readdirSync(dir).filter((file) => file.endsWith('.stories.tsx'));

  it('jede Plankopf-Seite hat eine Story, Sprache kommt aus der Toolbar', () => {
    const titles = stories.map(
      (file) => /title: '([^']+)'/.exec(readFileSync(join(dir, file), 'utf8'))?.[1],
    );
    for (const title of [
      'Compositions/Plankopf Start',
      'Compositions/Architecture',
      'Compositions/Principles',
      'Compositions/Career',
      'Compositions/Contact',
    ]) {
      expect(titles).toContain(title);
    }
    for (const file of stories.filter((f) => !f.startsWith('Bestandsseite'))) {
      const source = readFileSync(join(dir, file), 'utf8');
      expect(source, file).toContain('compositionLocale(globals)');
      // Keine Sprach-Duplikate als eigene Exports.
      expect(source, file).not.toMatch(/export const (De|En)\b/);
    }
  });
});
