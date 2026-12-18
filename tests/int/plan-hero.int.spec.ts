import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { PlanHeroBlock } from '@/components/blocks/PlanHeroBlock';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { LAYER_KEYS } from '@/lib/layers';
import {
  planHeroNoPortrait,
  planHeroWithPortrait,
  type PlanHeroBlockData,
} from '@/stories/fixtures/plankopf';
import { mockCopy } from '@/stories/mockTranslations';

/**
 * PlanHero (Gate 2, Task 2): Struktur ohne DB, reines Server-Rendering des
 * Prop-Renderers, plus Datei-Test der Linien-Animation in `globals.css`.
 */

const LOCALES: FrontendLocale[] = ['de', 'en'];

function render(block: PlanHeroBlockData, locale: FrontendLocale = 'de'): Document {
  const html = renderToStaticMarkup(
    createElement(PlanHeroBlock, { block, locale, copy: mockCopy[locale].planHero }),
  );
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
}

function count(doc: Document, selector: string): number {
  return doc.querySelectorAll(selector).length;
}

describe('PlanHeroBlock: Struktur', () => {
  it.each(LOCALES)('%s: genau ein h1, lang = Locale', (locale) => {
    const doc = render(planHeroNoPortrait[locale], locale);
    expect(count(doc, 'h1')).toBe(1);
    expect(doc.querySelector('h1')?.textContent).toBe(planHeroNoPortrait[locale].heading);
    expect(doc.querySelector('section')?.getAttribute('lang')).toBe(locale);
  });

  it.each(LOCALES)('%s: Schicht-Links zeigen auf /<locale>/architecture#layer-<key>', (locale) => {
    const doc = render(planHeroNoPortrait[locale], locale);
    const hrefs = [...doc.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(LAYER_KEYS.map((key) => `/${locale}/architecture#layer-${key}`));
    const names = [...doc.querySelectorAll('nav a')].map((a) => a.textContent);
    expect(names).toEqual(LAYER_KEYS.map((key) => mockCopy[locale].planHero.layerNames[key]));
  });

  it('Schicht-Index existiert genau einmal (eine Landmark, ein Link-Satz) — auch mit Porträt', () => {
    for (const block of [planHeroNoPortrait.de, planHeroWithPortrait.de]) {
      const doc = render(block);
      expect(count(doc, 'nav')).toBe(1);
      for (const key of LAYER_KEYS) {
        expect(count(doc, `a[href$="#layer-${key}"]`)).toBe(1);
      }
    }
  });

  it('Index trägt Label, Hinweis und Anfrage-Beschreibung; das SVG ist aria-hidden', () => {
    const doc = render(planHeroNoPortrait.de);
    const nav = doc.querySelector('nav');
    const labelId = nav?.getAttribute('aria-labelledby') ?? '';
    expect(doc.getElementById(labelId)?.textContent).toBe(mockCopy.de.planHero.layerIndexLabel);
    const described = (nav?.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => doc.getElementById(id)?.textContent);
    expect(described).toEqual([mockCopy.de.planHero.layerIndexHint]);
    // Bedeutung der Anfrage-Linie erreicht Hilfstechnik genau einmal: als Name der Liste.
    expect(nav?.querySelector('ol')?.getAttribute('aria-label')).toBe(
      mockCopy.de.planHero.requestLineLabel,
    );
    const accessible = [...doc.querySelectorAll('[aria-label]')].filter(
      (el) => el.getAttribute('aria-label') === mockCopy.de.planHero.requestLineLabel,
    );
    expect(accessible.length).toBe(1);
    // Die sichtbare Beschriftung steht nur in der aria-hidden-Zeichnung.
    const visible = [...doc.querySelectorAll('p')].filter(
      (el) => el.textContent === mockCopy.de.planHero.requestLineLabel,
    );
    expect(visible.every((el) => el.closest('[aria-hidden="true"]'))).toBe(true);
    const line = doc.querySelector('line.request-line-draw');
    expect(line?.getAttribute('pathLength') ?? line?.getAttribute('pathlength')).toBe('1');
    expect(line?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(
      [...doc.querySelectorAll('svg')].every((svg) => svg.closest('[aria-hidden="true"]')),
    ).toBe(true);
  });

  it.each([
    ['ohne Porträt', planHeroNoPortrait.de],
    ['mit Porträt', planHeroWithPortrait.de],
  ] as const)(
    '%s: Zeichnung oberhalb der Falz ohne Links/nav/Tab-Stopps, Index im Band',
    (_, block) => {
      const doc = render(block);
      const above = doc.querySelector('[data-plan-hero="above-fold"]');
      const band = doc.querySelector('[data-plan-hero="band"]');
      expect(above?.querySelectorAll('a[href*="#layer-"]').length).toBe(0);
      expect(above?.querySelectorAll('nav').length).toBe(0);
      const cut = above?.querySelector('[data-plan-hero="cut"]');
      expect(cut?.getAttribute('aria-hidden')).toBe('true');
      expect(cut?.querySelectorAll('a, button, [tabindex]').length).toBe(0);
      // Zeichnung zeigt die vier Schichtnamen (dekorativ).
      for (const key of LAYER_KEYS) {
        expect(cut?.textContent).toContain(mockCopy.de.planHero.layerNames[key]);
      }
      expect(band?.querySelectorAll('nav').length).toBe(1);
      expect(band?.querySelectorAll('a[href*="#layer-"]').length).toBe(LAYER_KEYS.length);
    },
  );

  it('Band mit Index wird auch ohne Bandtext und Porträt gerendert; Spalten je Zustand', () => {
    const bare = render({ ...planHeroNoPortrait.de, bandText: null });
    expect(count(bare, '[data-plan-hero="band"] nav')).toBe(1);
    const noPhoto = render(planHeroNoPortrait.de);
    expect(
      noPhoto.querySelector('[data-plan-hero="band"] nav')?.parentElement?.className,
    ).toContain('lg:col-start-9');
    const withPhoto = render(planHeroWithPortrait.de);
    const wrapper = withPhoto.querySelector('[data-plan-hero="band"] nav')?.parentElement;
    expect(wrapper?.className).toContain('lg:col-start-7');
    expect(wrapper?.firstElementChild?.textContent).toContain('Ich mag Systeme');
  });

  it('Plankopf: <dl> mit je dt/dd-Paar, Daten in font-mono', () => {
    const doc = render(planHeroNoPortrait.de);
    const rows = doc.querySelectorAll('dl > div');
    expect(rows.length).toBe(planHeroNoPortrait.de.planHeader?.length);
    rows.forEach((row) => {
      expect(row.querySelectorAll('dt').length).toBe(1);
      expect(row.querySelectorAll('dd').length).toBe(1);
      expect(row.querySelector('dd')?.className).toContain('font-mono');
    });
  });

  it('CTAs nur bei Label UND Link; unsichere Links fallen weg', () => {
    const base = planHeroNoPortrait.de;
    const full = render(base);
    expect(full.querySelector(`a[href="${base.primaryLink}"]`)?.textContent).toBe(
      base.primaryLabel,
    );
    expect(full.querySelector(`a[href="${base.secondaryLink}"]`)?.textContent).toBe(
      base.secondaryLabel,
    );

    const partial = render({
      ...base,
      primaryLink: null,
      secondaryLabel: '',
    });
    expect(partial.body.textContent).not.toContain(base.primaryLabel ?? '§');
    expect(partial.body.textContent).not.toContain(base.secondaryLabel ?? '§');

    const unsafe = render({ ...base, primaryLink: 'javascript:alert(1)' });
    expect(unsafe.querySelector('a[href^="javascript"]')).toBeNull();
    expect(unsafe.body.textContent).not.toContain(base.primaryLabel ?? '§');
  });

  it('Porträt nur bei Bild: ohne Bild kein img/figure, mit Bild 4:5 und alt', () => {
    const without = render(planHeroNoPortrait.de);
    expect(count(without, 'img')).toBe(0);
    expect(count(without, 'figure')).toBe(0);

    const altOnly = render({
      ...planHeroNoPortrait.de,
      portrait: { image: null, alt: 'x', caption: 'y' },
    });
    expect(count(altOnly, 'img')).toBe(0);
    expect(count(altOnly, 'figure')).toBe(0);

    const unpopulated = render({ ...planHeroNoPortrait.de, portrait: { image: 42, alt: 'x' } });
    expect(count(unpopulated, 'img')).toBe(0);

    const withImage = render(planHeroWithPortrait.de);
    const img = withImage.querySelector('img');
    expect(img?.getAttribute('alt')).toBe(planHeroWithPortrait.de.portrait.alt);
    expect(img?.getAttribute('fetchpriority')).not.toBe('high');
    expect(img?.getAttribute('style')).toContain('50% 35%');
    expect(img?.parentElement?.className).toContain('aspect-[4/5]');
    expect(withImage.querySelector('figcaption')?.textContent).toBe(
      planHeroWithPortrait.de.portrait.caption,
    );

    // Echte Upload-URL: mediaSrc() macht daraus einen Pfad, `sizes` ist gesetzt,
    // der Fokuspunkt kommt aus dem Media-Dokument.
    const uploaded = render({
      ...planHeroWithPortrait.de,
      portrait: {
        ...planHeroWithPortrait.de.portrait,
        image: {
          ...planHeroWithPortrait.de.portrait.image,
          url: 'https://mostheimer.de/api/media/file/portrait.png',
          focalX: 40,
          focalY: 20,
        },
      },
    }).querySelector('img');
    expect(uploaded?.getAttribute('sizes')).toBeTruthy();
    expect(uploaded?.getAttribute('src')).not.toContain('mostheimer.de');
    expect(uploaded?.getAttribute('src')).toContain(
      encodeURIComponent('/api/media/file/portrait.png'),
    );
    expect(uploaded?.getAttribute('style')).toContain('40% 20%');
  });

  it.each(LOCALES)('%s: oberhalb der Falz mit und ohne Porträt identisch', (locale) => {
    const above = (block: PlanHeroBlockData) =>
      render(block, locale)
        .querySelector('[data-plan-hero="above-fold"]')
        ?.outerHTML.replaceAll(String(block.id), 'ID');
    expect(above(planHeroWithPortrait[locale])).toBe(above(planHeroNoPortrait[locale]));
  });

  it('keine leeren Elemente bei minimalem Block', () => {
    const doc = render({
      blockType: 'planHero',
      id: 'min',
      roleLine: 'Rolle',
      heading: 'Titel',
      subline: 'Satz',
    });
    expect(count(doc, 'dl')).toBe(0);
    expect(count(doc, 'figure')).toBe(0);
    expect(count(doc, '[data-plan-hero="band"] nav')).toBe(1);
    const empty = [...doc.querySelectorAll('p, a, dt, dd, h1, figcaption')].filter(
      (el) => !el.textContent?.trim(),
    );
    expect(empty).toEqual([]);
  });

  it('keine Radien, keine Tailwind-Standardfarben', () => {
    const html = renderToStaticMarkup(
      createElement(PlanHeroBlock, {
        block: planHeroWithPortrait.de,
        locale: 'de',
        copy: mockCopy.de.planHero,
      }),
    );
    expect(html).not.toMatch(/\brounded/);
    expect(html).not.toMatch(/\b(emerald|cyan|rose|gray|slate-\d|zinc|neutral)-\d/);
  });
});

describe('globals.css: Anfrage-Linie', () => {
  const css = readFileSync(path.join(process.cwd(), 'src/app/globals.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

  it('animiert die Linie nur unter html.motion-assets (ohne no-animations, ohne reduced motion) mit var(--motion-draw)', () => {
    const rules = [...css.matchAll(/([^{}]*)\{[^{}]*request-line-draw[^{}]*\}/g)];
    const animationRules = rules.filter((match) => /animation\s*:/.test(match[0]));
    expect(animationRules.length).toBe(1);
    const [rule] = animationRules;
    const selector = rule[1].trim();
    expect(selector).toMatch(/^html\.motion-assets:not\(\.no-animations\)/);
    expect(selector).toContain('body:not(.no-animations)');
    expect(rule[0]).toContain('var(--motion-draw)');
    expect(rule[0]).toContain('stroke-dasharray: 1');

    // Die Regel steht in einem no-preference-Block (nie bei reduced motion).
    const before = css.slice(0, rule.index);
    const lastMedia = before.lastIndexOf('@media');
    expect(before.slice(lastMedia)).toMatch(/^@media \(prefers-reduced-motion: no-preference\)/);
  });

  it('Keyframes animieren nur stroke-dashoffset', () => {
    const match = /@keyframes request-line-draw\s*\{([\s\S]*?\}\s*)\}/.exec(css);
    expect(match).not.toBeNull();
    const props = [...(match?.[1] ?? '').matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    expect(new Set(props)).toEqual(new Set(['stroke-dashoffset']));
  });

  it('außerhalb des Guardrails setzt kein Selektor ein Dash-Muster auf die Linie', () => {
    const dashRules = [
      ...css.matchAll(/([^{}]*)\{[^{}]*stroke-dash(array|offset)[^{}]*\}/g),
    ].filter((match) => !/^\s*(from|to|\d+%)\s*$/.test(match[1]));
    for (const rule of dashRules) {
      expect(rule[1]).toContain('html.motion-assets');
    }
  });
});
