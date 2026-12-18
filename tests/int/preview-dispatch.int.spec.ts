import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { allBlocks } from '@/cms/blocks';
import { PreviewBlockRenderer } from '@/components/preview/PreviewBlocks';
import type { PreviewVariant } from '@/components/preview/PreviewBlocks';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { LAYER_KEYS } from '@/lib/layers';
import { COPY_KEYS } from '@/lib/translations';
import { previewCopyByLocale } from '@/stories/fixtures/features';
import {
  plankopfPages,
  systemMapBlock,
  timelineReferenceMarkersBlock,
  type SystemMapBlockData,
} from '@/stories/fixtures/plankopf';
import { mockCopy } from '@/stories/mockTranslations';
import { containsForbiddenPlace } from './forbiddenPlaces';

/**
 * `variant` (Hero-Look) und `locale` (Sprache) sind getrennte Props des
 * Preview-Dispatchers. Früher ging `variant` als `locale` durch und verbog
 * sprachabhängige Ausgaben auf die englische Variante — auf jeder Seite.
 *
 * Kein DB, kein Netz: reines Server-Rendering der Client-Komponente.
 */

const LOCALES: FrontendLocale[] = ['de', 'en'];
const VARIANTS: PreviewVariant[] = ['home', 'compact'];

function renderPlanHero(locale: FrontendLocale, variant: PreviewVariant): string {
  const [block] = plankopfPages.start[locale];
  if (!block) throw new Error('Startseite ohne Block');
  return renderToStaticMarkup(
    createElement(PreviewBlockRenderer, {
      block,
      locale,
      variant,
      copy: previewCopyByLocale[locale],
    }),
  );
}

describe('PreviewBlockRenderer: variant und locale sind unabhängig', () => {
  it.each(VARIANTS)('locale en → Schicht-Links unter /en (variant %s)', (variant) => {
    const html = renderPlanHero('en', variant);
    expect(html).toContain('href="/en/architecture#layer-');
    expect(html).not.toContain('href="/de/architecture#layer-');
  });

  it.each(VARIANTS)('locale de → Schicht-Links unter /de (variant %s)', (variant) => {
    const html = renderPlanHero('de', variant);
    expect(html).toContain('href="/de/architecture#layer-');
    expect(html).not.toContain('href="/en/architecture#layer-');
  });

  /** Seit Gate 2 hat jeder Plankopf-Block eine Komponente: kein Block rendert leer. */
  it.each(LOCALES)('%s: jeder Plankopf-Block der Startseite rendert sichtbar', (locale) => {
    const blocks = [...plankopfPages.start[locale], ...plankopfPages.startWithPortrait[locale]];
    for (const block of blocks) {
      const html = renderToStaticMarkup(
        createElement(PreviewBlockRenderer, {
          block,
          locale,
          variant: 'home',
          copy: previewCopyByLocale[locale],
        }),
      );
      expect(html, block.blockType).not.toBe('');
    }
  });
});

describe('Preview-Copy', () => {
  it.each(LOCALES)('%s: jedes Plankopf-Bundle ist vorhanden und ohne leere Texte', (locale) => {
    const copy = previewCopyByLocale[locale];
    const bundles = [
      copy.planHero,
      copy.systemMap,
      copy.tradeOffs,
      copy.beyondWork,
      copy.topicMatrix,
    ];
    const strings: string[] = [];
    const collect = (value: unknown): void => {
      if (typeof value === 'string') strings.push(value);
      else if (value && typeof value === 'object') Object.values(value).forEach(collect);
    };
    bundles.forEach(collect);
    expect(strings.length).toBeGreaterThan(20);
    expect(strings.every((text) => text.trim().length > 0)).toBe(true);
  });

  it.each(LOCALES)('%s: Schichtnamen decken alle LAYER_KEYS und folgen der Registry', (locale) => {
    // Die Namen sind Eigennamen der Schichten und in beiden Sprachen gleich;
    // maßgeblich ist die Registry (`layers.<key>.name`), nicht der Mock selbst.
    const registry = Object.fromEntries(
      LAYER_KEYS.map((key) => [key, COPY_KEYS[`layers.${key}.name`]]),
    );
    expect(mockCopy[locale].planHero.layerNames).toEqual(registry);
    expect(mockCopy[locale].systemMap.layerNames).toEqual(registry);
  });

  it.each(LOCALES)('%s: Timeline-Copy trägt Referenzen- und Marker-Label', (locale) => {
    const { timeline } = previewCopyByLocale[locale];
    expect(timeline.referencesLabel.trim()).not.toBe('');
    expect(timeline.layerMarkerLabel.trim()).not.toBe('');
  });

  it('DE und EN unterscheiden sich in den Block-Labels (kein Durchreichen)', () => {
    expect(mockCopy.de.tradeOffs.levelCode).not.toBe(mockCopy.en.tradeOffs.levelCode);
    expect(mockCopy.de.timeline.stationPlural).not.toBe(mockCopy.en.timeline.stationPlural);
  });
});

describe('Plankopf-Fixtures', () => {
  const slugs = new Set<string>(allBlocks.map((block) => block.slug));
  // Die übrigen Alt-Blöcke (bentoGrid, skillset, …) sind seit Gate 4 nicht mehr
  // registriert und fallen schon am `slugs.has`-Check durch.
  const legacy = new Set([
    'hero',
    // `techSection` bleibt über Gate 4 hinaus (Task 9) und trägt auf „Austausch“
    // die Kanäle — erlaubt. `richText`/`imageText`/`callToAction` bleiben zwar
    // auch, gehören aber nicht in die Plankopf-Seiten.
    'richText',
    'imageText',
    'callToAction',
  ]);
  const entries = Object.entries(plankopfPages).flatMap(([name, byLocale]) =>
    LOCALES.map((locale) => ({ name, locale, layout: byLocale[locale] })),
  );

  it.each(entries)('$name/$locale: nur registrierte Blocktypen, keine Alt-Blöcke', ({ layout }) => {
    expect(layout.length).toBeGreaterThan(0);
    for (const block of layout) {
      expect(slugs.has(block.blockType)).toBe(true);
      expect(legacy.has(block.blockType)).toBe(false);
    }
  });

  it.each(entries)('$name/$locale: Block-IDs sind eindeutig', ({ layout }) => {
    const ids = layout.map((block) => block.id);
    expect(ids.every((id) => typeof id === 'string' && id.length > 0)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(LOCALES)('%s: systemMap.layers = LAYER_KEYS, je einmal, in Reihenfolge', (locale) => {
    const block: SystemMapBlockData = systemMapBlock[locale];
    const layers = (block.layers ?? []).map((row) => row.layer);
    expect(layers).toEqual([...LAYER_KEYS]);
    for (const row of block.layers ?? []) {
      expect((row.evidence ?? []).length).toBeGreaterThanOrEqual(1);
      expect((row.evidence ?? []).length).toBeLessThanOrEqual(3);
    }
  });

  it('Start-Seite: mit und ohne Porträt unterscheiden sich nur im planHero', () => {
    for (const locale of LOCALES) {
      const [heroPlain, ...restPlain] = plankopfPages.start[locale];
      const [heroPortrait, ...restPortrait] = plankopfPages.startWithPortrait[locale];
      expect(restPortrait).toEqual(restPlain);
      expect(heroPlain?.blockType).toBe('planHero');
      expect(heroPortrait?.blockType).toBe('planHero');
      if (heroPlain?.blockType === 'planHero' && heroPortrait?.blockType === 'planHero') {
        expect(heroPlain.portrait?.image).toBeUndefined();
        expect(heroPortrait.portrait?.image).toBeTruthy();
        expect(heroPortrait.heading).toBe(heroPlain.heading);
        expect(heroPortrait.planHeader).toEqual(heroPlain.planHeader);
      }
    }
  });

  it('Referenzen: hoerzu.de mit Beschreibung, BORA und Allianz nur Name + Zeitraum', () => {
    for (const locale of LOCALES) {
      const timeline = plankopfPages.career[locale].find((block) => block.blockType === 'timeline');
      expect(timeline?.blockType).toBe('timeline');
      if (timeline?.blockType !== 'timeline') continue;
      const byName = new Map((timeline.references ?? []).map((ref) => [ref.name, ref]));
      expect(byName.get('hoerzu.de')?.description).toBeTruthy();
      for (const name of ['BORA', 'Allianz']) {
        const ref = byName.get(name);
        expect(ref?.period).toBeTruthy();
        expect(ref?.description).toBeUndefined();
      }
      // Echte Namen tragen keine erfundenen Schicht-Marker, Zeiträume sind neutral.
      for (const ref of timeline.references ?? []) {
        expect(ref.layers).toBeUndefined();
        expect(ref.period).toBe('20XX – 20XX');
      }
    }
  });

  it('Marker-Fixture: eine generische Beispiel-Referenz, nicht in den Seiten', () => {
    for (const locale of LOCALES) {
      const refs = timelineReferenceMarkersBlock[locale].references ?? [];
      expect(refs).toHaveLength(1);
      expect(refs[0]?.layers).toEqual([...LAYER_KEYS]);
      expect(JSON.stringify(plankopfPages)).not.toContain(timelineReferenceMarkersBlock[locale].id);
    }
    expect(timelineReferenceMarkersBlock.de.references?.[0]?.name).toBe('Beispiel-Referenz');
  });

  it('Systemkarte: genau ein dokumentierter Beleg je Schicht, keine Fremdbehauptungen', () => {
    for (const locale of LOCALES) {
      const text = JSON.stringify(systemMapBlock[locale]);
      expect(text).not.toMatch(/kubernetes|vorwärts und rückwärts|forwards and backwards/i);
      for (const row of systemMapBlock[locale].layers ?? []) {
        expect(row.evidence).toHaveLength(1);
      }
    }
  });

  it('Leitplanken: Rollenzeile, Headline und verbotene Wörter', () => {
    const text = JSON.stringify(plankopfPages);
    expect(text).toContain('Specialist FullStack TypeScript · Teammanagerin');
    expect(text).toContain('Specialist FullStack TypeScript · Team Manager');
    expect(text).toContain('Gute Architektur merkt man im dritten Jahr.');
    expect(text).toContain('Good architecture shows in year three.');
    expect(text).not.toMatch(/team lead|hire me|freelance|\btrans\b/i);
    expect(containsForbiddenPlace(text)).toBe(false);
  });
});
