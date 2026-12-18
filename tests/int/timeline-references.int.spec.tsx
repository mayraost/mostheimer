import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { TimelineBlock } from '@/components/blocks/TimelineBlock';
import {
  REFERENCES_ANCHOR_ID,
  hasReferences,
  layerMarkerHref,
  referencesAnchorIndex,
  toReferenceViews,
  type TimelineBlockData,
} from '@/components/blocks/timelineLogic';
import { PageComposition } from '@/stories/compositions/PageComposition';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { LAYER_KEYS } from '@/lib/layers';
import {
  careerTimelineBlock,
  systemMapBlock,
  timelineReferenceMarkersBlock,
  tradeOffsBlock,
} from '@/stories/fixtures/plankopf';
import { mockCopy } from '@/stories/mockTranslations';

/**
 * Timeline-Referenzen (Gate 2, Task 6): Aufbereitung der Referenzen, NDA-
 * Fallback ohne leere Elemente, Schicht-Links in die Systemkarte und genau
 * ein `id="references"` pro Seite. Kein DB, kein Netz.
 */

const LOCALES: FrontendLocale[] = ['de', 'en'];

function parse(html: string): Document {
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
}

function render(
  block: TimelineBlockData,
  locale: FrontendLocale = 'de',
  referencesAnchor = false,
): Document {
  return parse(
    renderToStaticMarkup(
      createElement(TimelineBlock, {
        block,
        locale,
        copy: mockCopy[locale].timeline,
        referencesAnchor,
      }),
    ),
  );
}

const ndaOnly: TimelineBlockData = {
  ...careerTimelineBlock.de,
  id: 'tl-nda',
  references: [
    { id: 'r1', name: 'BORA', period: '20XX – 20XX', description: '   ', layers: [] },
    { id: 'r2', name: 'Allianz', period: '20XX – 20XX', description: null, layers: null },
  ],
};

describe('toReferenceViews', () => {
  it('leere Beschreibung → null, Schichten nach LAYER_ORDER, ohne Dubletten/Unbekannte', () => {
    const views = toReferenceViews([
      {
        id: 'a',
        name: ' X ',
        period: '20XX',
        description: '  ',
        // Datenreihenfolge verdreht, Dublette, unbekannter Schlüssel.
        layers: ['data', 'edge', 'data', 'nope' as 'edge', 'app'],
      },
    ]);
    expect(views).toEqual([
      { id: 'a', name: 'X', period: '20XX', description: null, layers: ['edge', 'app', 'data'] },
    ]);
  });

  it('Zeilen ohne Namen fallen weg', () => {
    expect(toReferenceViews([{ name: '  ', period: '20XX' }])).toEqual([]);
    expect(toReferenceViews(null)).toEqual([]);
  });
});

describe('referencesAnchorIndex', () => {
  it('erster Timeline-Block MIT Referenzen; andere Blöcke und Timelines ohne Referenzen zählen nicht', () => {
    const withoutRefs: TimelineBlockData = {
      ...careerTimelineBlock.de,
      id: 'tl-empty',
      references: [],
    };
    const layout = [
      systemMapBlock.de,
      withoutRefs,
      careerTimelineBlock.de,
      timelineReferenceMarkersBlock.de,
    ];
    expect(referencesAnchorIndex(layout)).toBe(2);
    expect(hasReferences(withoutRefs)).toBe(false);
    expect(hasReferences(tradeOffsBlock.de)).toBe(false);
    expect(referencesAnchorIndex([systemMapBlock.de, withoutRefs])).toBe(-1);
    expect(referencesAnchorIndex([])).toBe(-1);
  });

  it('nur namenlose Referenzen = keine Referenzen (sonst ID auf einem Block ohne Abschnitt)', () => {
    const blank: TimelineBlockData = {
      ...careerTimelineBlock.de,
      references: [{ name: ' ', period: '20XX' }],
    };
    expect(referencesAnchorIndex([blank, careerTimelineBlock.de])).toBe(1);
    expect(render(blank, 'de', true).querySelector('[data-timeline="references"]')).toBeNull();
  });
});

describe('TimelineBlock: Referenzen', () => {
  it.each(LOCALES)('%s: Abschnitt mit Überschrift und je ein Einzeiler pro Referenz', (locale) => {
    const block = careerTimelineBlock[locale];
    const doc = render(block, locale, true);
    const section = doc.querySelector('[data-timeline="references"]');
    expect(section?.tagName).toBe('SECTION');
    expect(section?.id).toBe(REFERENCES_ANCHOR_ID);
    // Keine benannte Region (sonst axe landmark-unique bei zwei Blöcken).
    expect(section?.hasAttribute('aria-labelledby')).toBe(false);
    const heading = section?.querySelector('h2, h3');
    expect(heading?.textContent).toBe(block.referencesHeading);
    const items = Array.from(section?.querySelectorAll('[data-reference]') ?? []);
    expect(items.map((item) => item.querySelector('span')?.textContent)).toEqual(
      (block.references ?? []).map((reference) => reference.name),
    );
    // Zeitraum in Mono.
    for (const item of items) {
      expect(item.querySelector('.font-mono')?.textContent).toBe('20XX – 20XX');
    }
  });

  it('Überschrift fällt auf copy.referencesLabel zurück', () => {
    const doc = render({ ...careerTimelineBlock.de, referencesHeading: '  ' });
    const section = doc.querySelector('[data-timeline="references"]');
    const heading = section?.querySelector('h2, h3');
    expect(heading?.textContent).toBe(mockCopy.de.timeline.referencesLabel);
  });

  it('ohne referencesAnchor keine ID; ohne Referenzen kein Abschnitt', () => {
    expect(render(careerTimelineBlock.de).querySelector('[id="references"]')).toBeNull();
    expect(
      render(careerTimelineBlock.de).querySelector('[data-timeline="references"]'),
    ).not.toBeNull();
    const none = render({ ...careerTimelineBlock.de, references: null }, 'de', true);
    expect(none.querySelector('[data-timeline="references"]')).toBeNull();
    expect(none.querySelector('[id="references"]')).toBeNull();
  });

  it('NDA-Fallback: nur Name + Zeitraum, keine leeren Elemente, keine Marker', () => {
    const doc = render(ndaOnly, 'de', true);
    const items = Array.from(doc.querySelectorAll('[data-reference]'));
    expect(items).toHaveLength(2);
    for (const item of items) {
      // Genau ein Kind: die Zeile mit Name und Zeitraum.
      expect(item.children).toHaveLength(1);
      expect(item.querySelectorAll('a')).toHaveLength(0);
      expect(item.textContent).not.toContain(mockCopy.de.timeline.layerMarkerLabel);
      for (const node of Array.from(item.querySelectorAll('*'))) {
        expect(node.textContent?.trim()).not.toBe('');
      }
    }
    // Gemischt (Fixture): hoerzu.de mit Satz, BORA/Allianz ohne — ebenfalls ohne leere Knoten.
    for (const node of Array.from(
      render(careerTimelineBlock.de).querySelectorAll('[data-reference] *'),
    )) {
      expect(node.textContent?.trim()).not.toBe('');
    }
  });

  it.each(LOCALES)(
    '%s: Schicht-Marker = Links in die Systemkarte, Text aus Layer-Copy',
    (locale) => {
      const doc = render(timelineReferenceMarkersBlock[locale], locale, true);
      const links = Array.from(doc.querySelectorAll<HTMLAnchorElement>('a[data-layer-marker]'));
      expect(links.map((link) => link.getAttribute('href'))).toEqual(
        LAYER_KEYS.map((key) => `/${locale}/architecture#layer-${key}`),
      );
      expect(links.map((link) => link.textContent)).toEqual(
        LAYER_KEYS.map((key) => mockCopy[locale].timeline.layerNames[key]),
      );
      for (const link of links) {
        expect(link.className).toContain('min-h-11');
        expect(link.className).toContain('focus-visible:outline-offset-3');
        expect(link.className).toContain('focus-visible:outline-sea');
      }
      // Marker-Liste ist über das sichtbare Label benannt.
      const list = links[0]?.closest('ul');
      const label = doc.getElementById(list?.getAttribute('aria-labelledby') ?? '');
      expect(label?.textContent).toBe(mockCopy[locale].timeline.layerMarkerLabel);
      expect(layerMarkerHref(locale, 'core')).toBe(`/${locale}/architecture#layer-core`);
    },
  );
});

describe('#references genau einmal pro Seite', () => {
  it.each(LOCALES)('%s: zwei Timeline-Blöcke mit Referenzen → eine ID, am ersten', (locale) => {
    const doc = parse(
      renderToStaticMarkup(
        createElement(PageComposition, {
          variant: 'compact',
          locale,
          blocks: [careerTimelineBlock[locale], timelineReferenceMarkersBlock[locale]],
        }),
      ),
    );
    const sections = doc.querySelectorAll('[data-timeline="references"]');
    expect(sections).toHaveLength(2);
    expect(doc.querySelectorAll('[id="references"]')).toHaveLength(1);
    expect(sections[0]?.id).toBe('references');
    expect(sections[1]?.hasAttribute('id')).toBe(false);
  });

  it('alle drei Layout-Schleifen nutzen referencesAnchorIndex', () => {
    const root = path.resolve(__dirname, '../../src');
    for (const file of [
      'app/(frontend)/[locale]/[[...slug]]/page.tsx',
      'components/preview/PreviewLive.tsx',
      'stories/compositions/PageComposition.tsx',
    ]) {
      const source = readFileSync(path.join(root, file), 'utf8');
      expect(source, file).toMatch(/referencesAnchorIndex\(/);
      expect(source, file).toMatch(/referencesAnchor=\{index === referencesIndex\}/);
    }
  });
});

describe('Plankopf-Tokens in Timeline und Rail', () => {
  it('keine Emerald-/Cyan-/Radius-/Glow-/Verlauf-Reste', () => {
    const root = path.resolve(__dirname, '../../src/components/blocks');
    for (const file of ['TimelineBlock.tsx', 'TimelineRail.tsx', 'TimelineRail.stories.tsx']) {
      const source = readFileSync(path.join(root, file), 'utf8');
      expect(source, file).not.toMatch(
        /emerald-|cyan-|rounded|shadow-|gradient|animate-pulse|backdrop-blur|data-reveal|rgba\(/,
      );
    }
  });

  it('Sticky-Header-Abstand am Anker (scroll-margin unter/ab lg)', () => {
    const section = render(careerTimelineBlock.de, 'de', true).getElementById('references');
    // `html { scroll-padding-top: 6rem }` deckt < lg ab; ab lg (88-px-Header) +1rem.
    expect(section?.className).toContain('lg:scroll-mt-4');
    expect(section?.className).not.toMatch(/(^|\s)scroll-mt-/);
    const css = readFileSync(path.resolve(__dirname, '../../src/app/globals.css'), 'utf8');
    expect(css).toMatch(/scroll-padding-top:\s*6rem/);
  });
});
