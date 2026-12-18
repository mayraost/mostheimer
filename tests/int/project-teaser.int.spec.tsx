import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ProjectShowcaseBlock } from '@/components/blocks/ProjectShowcaseBlock';
import { ProjectTeaser, TEASER_IMAGE_SIZES } from '@/components/projects/ProjectTeaser';
import { ProjectDetail } from '@/components/projects/ProjectDetail';
import { pickProjectImage } from '@/components/projects/pickImage';
import { toProjectView } from '@/components/projects/projectView';
import { toShowcaseItem } from '@/components/projects/showcaseView';
import {
  TEASER_BREAKPOINTS,
  TEASER_FORMATS,
  TEASER_VIEWBOX,
  buildTeaserLayout,
  buildTeaserLayouts,
  teaserParts,
  teaserSheetCode,
  teaserSheetValue,
  type TeaserRect,
} from '@/components/projects/teaserLayout';
import type { Project } from '@/cms/cache/frontend/queries';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import type { Media } from '@/payload-types';
import { COPY_KEYS } from '@/lib/translations';
import { projectShowcaseBlock, showcaseViewDefault } from '@/stories/fixtures/blocksB';
import { projectFull, projectMinimal } from '@/stories/fixtures/features';
import { mockCopy } from '@/stories/mockTranslations';

/**
 * Projekt-Teaser: gezeichnetes Planblatt statt vorgerendertem Cover, Format per
 * Container Query. Reine Layout-Logik + SSR-Markup der Kachel/des Heros, DE und
 * EN, mit und ohne Basisbild. Kein DB, kein Netz.
 */

const LOCALES: FrontendLocale[] = ['de', 'en'];
const TEASER_SOURCE = readFileSync(
  path.resolve(__dirname, '../../src/components/projects/ProjectTeaser.tsx'),
  'utf8',
);

function inside(inner: TeaserRect, outer: TeaserRect) {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  );
}

function overlaps(a: TeaserRect, b: TeaserRect) {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

function parse(html: string): Document {
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
}

describe('teaserLayout — reine Logik', () => {
  it('Blattnummer ist stabil: aus der id, ohne id aus dem Slug-Hash; Locale-Code dahinter', () => {
    expect(teaserSheetCode(6, 'x')).toBe('P-006');
    expect(teaserSheetCode(1234, 'x')).toBe('P-1234');
    expect(teaserSheetCode(null, 'yoga')).toBe(teaserSheetCode(null, 'yoga'));
    expect(teaserSheetCode(null, 'yoga')).toMatch(/^P-\d{3}$/);
    expect(teaserSheetValue(42, 'x', 'de')).toBe('P-042 · DE');
    expect(teaserSheetValue(42, 'x', 'en')).toBe('P-042 · EN');
  });

  it('Stückliste: getrimmt, leere Einträge raus, begrenzt', () => {
    expect(teaserParts([' Next.js  16 ', '', 'Payload', 'Postgres'], 2)).toEqual([
      'Next.js 16',
      'Payload',
    ]);
    expect(teaserParts(['a'], 0)).toEqual([]);
  });

  it.each(TEASER_FORMATS)(
    'Geometrie %s: Rahmen, Plate, Schriftfeld, Stückliste im viewBox',
    (format) => {
      const layout = buildTeaserLayout(format);
      const box = { x: 0, y: 0, ...TEASER_VIEWBOX[format] };
      expect(inside(layout.frame, box)).toBe(true);
      expect(inside(layout.plate, layout.frame)).toBe(true);
      expect(inside(layout.titleBlock.rect, layout.frame)).toBe(true);
      expect(overlaps(layout.plate, layout.titleBlock.rect)).toBe(false);
      for (const cell of layout.titleBlock.cells) {
        expect(inside(cell.rect, layout.titleBlock.rect)).toBe(true);
      }
      if (layout.parts) {
        expect(inside(layout.parts.rect, layout.frame)).toBe(true);
        expect(overlaps(layout.parts.rect, layout.plate)).toBe(false);
        expect(overlaps(layout.parts.rect, layout.titleBlock.rect)).toBe(false);
      }
      // Prozent-Boxen liegen in 0–100.
      for (const b of [layout.plateBox, ...layout.titleBlock.cells.map((c) => c.box)]) {
        expect(b.left).toBeGreaterThanOrEqual(0);
        expect(b.top).toBeGreaterThanOrEqual(0);
        expect(b.left + b.width).toBeLessThanOrEqual(100);
        expect(b.top + b.height).toBeLessThanOrEqual(100);
      }
    },
  );

  it('Dichte steigt mit dem Format: compact ohne Stückliste/Maßketten, tile 4 Zellen, hero 12:5', () => {
    const [compact, tile, hero] = buildTeaserLayouts();
    expect(compact.parts).toBeNull();
    expect(compact.dimensions).toHaveLength(0);
    expect(compact.titleBlock.cells.map((c) => c.key)).toEqual(['sheet', 'title']);
    expect(tile.parts?.maxRows).toBe(5);
    expect(tile.dimensions).toHaveLength(2);
    expect(tile.titleBlock.cells.map((c) => c.key).sort()).toEqual(
      ['kind', 'scale', 'sheet', 'title'].sort(),
    );
    expect(hero.parts?.maxRows).toBe(3);
    expect([compact.aspectRatio, tile.aspectRatio, hero.aspectRatio]).toEqual([
      '16 / 9',
      '16 / 9',
      '12 / 5',
    ]);
    // Aspect-Ratio passt exakt zum viewBox (SVG wird nicht verzerrt).
    for (const layout of [compact, tile, hero]) {
      const [w, h] = layout.aspectRatio.split('/').map((v) => Number(v.trim()));
      expect(layout.viewBox.width / layout.viewBox.height).toBeCloseTo(w / h, 5);
    }
  });

  it('gleiche Eingabe → identisches Layout (SSR = Hydration)', () => {
    expect(JSON.stringify(buildTeaserLayouts())).toBe(JSON.stringify(buildTeaserLayouts()));
  });

  it('Container-Schwellen in der Logik = literale Klassen im Renderer (keine Viewport-Queries)', () => {
    const tile = `@[${TEASER_BREAKPOINTS.tile}rem]/project-teaser:`;
    const hero = `@[${TEASER_BREAKPOINTS.hero}rem]/project-teaser:`;
    expect(TEASER_SOURCE).toContain('@container/project-teaser');
    expect(TEASER_SOURCE).toContain(`${tile}hidden`);
    expect(TEASER_SOURCE).toContain(`${tile}block`);
    expect(TEASER_SOURCE).toContain(`${hero}aspect-[12/5]`);
    // Viewport-Varianten (sm:/md:/lg:/xl:) haben im Teaser nichts verloren.
    expect(TEASER_SOURCE).not.toMatch(/["'\s](sm|md|lg|xl|2xl):[a-z]/);
  });
});

describe('Cover null-sicher (coverImage optional)', () => {
  const base = {
    id: 6,
    slug: 'yogaraum-ahrensburg',
    title: 'Yogaraum',
    teaser: '',
    kind: 'product',
    stack: ['Next.js'],
    updatedAt: '2026-12-18T00:00:00.000Z',
    createdAt: '2026-12-18T00:00:00.000Z',
  } as unknown as NonNullable<Project>;

  it.each([undefined, null, 7])('pickProjectImage(%s) → null', (value) => {
    expect(pickProjectImage(value as Media | number | null | undefined, 'tile')).toBeNull();
  });

  it('Tile und Detail ohne Cover: cover/hero null, View bleibt gültig', () => {
    expect(toShowcaseItem(base, 'de')?.cover).toBeNull();
    const view = toProjectView(base, 'de');
    expect(view?.hero).toBeNull();
    expect(view?.cover).toBeNull();
    expect(view?.locale).toBe('de');
  });

  it('Fokuspunkt wird zu object-position, Featured nutzt tileWide', () => {
    const media = {
      id: 1,
      alt: 'Screenshot',
      url: 'https://mostheimer.de/api/media/file/a.png',
      width: 2000,
      height: 1000,
      focalX: 20,
      focalY: 130,
      variants: {
        tile: {
          url: 'https://mostheimer.de/api/media/file/a-768x432.png',
          width: 768,
          height: 432,
        },
        tileWide: {
          url: 'https://mostheimer.de/api/media/file/a-1280x720.png',
          width: 1280,
          height: 720,
        },
      },
    } as unknown as Media;
    const image = pickProjectImage(media, 'tile');
    expect(image?.position).toBe('20% 100%');
    expect(image?.url).toBe('/api/media/file/a-768x432.png');
    const featured = toShowcaseItem({ ...base, featured: true, coverImage: media }, 'de');
    expect(featured?.cover?.url).toBe('/api/media/file/a-1280x720.png');
  });
});

describe('Copy-Keys des Teasers', () => {
  it('alle Labels sind registriert (EN-Seed)', () => {
    const keys = Object.keys(COPY_KEYS).filter((key) => key.startsWith('blocks.projectTeaser.'));
    expect(keys.sort()).toEqual(
      [
        'blocks.projectTeaser.kindLabel',
        'blocks.projectTeaser.noImageLabel',
        'blocks.projectTeaser.planLabel',
        'blocks.projectTeaser.scaleLabel',
        'blocks.projectTeaser.scaleValue',
        'blocks.projectTeaser.sheetLabel',
        'blocks.projectTeaser.stackLabel',
        'blocks.projectTeaser.titleLabel',
      ].sort(),
    );
  });
});

describe('SSR-Markup', () => {
  const image = projectFull.cover;

  function renderTeaser(locale: FrontendLocale, withImage: boolean) {
    return parse(
      renderToStaticMarkup(
        createElement(ProjectTeaser, {
          id: 42,
          slug: 'internal-dashboard',
          title: 'Internal Dashboard',
          kindLabel: mockCopy[locale].projectShowcase.kindLabels.product,
          stack: ['TypeScript', 'Next.js 16'],
          image: withImage ? image : null,
          locale,
          copy: mockCopy[locale].projectShowcase.teaser,
        }),
      ),
    ).querySelector('[data-project-teaser]')!;
  }

  it.each(LOCALES)('Teaser %s mit Bild: drei Formate, ein Bild, Overlays aria-hidden', (locale) => {
    const root = renderTeaser(locale, true);
    expect(root.getAttribute('data-teaser-variant')).toBe('image');
    expect(root.className).toContain('@container/project-teaser');
    const box = root.firstElementChild!;
    expect(box.className).toContain('aspect-video');
    expect(box.className).toContain('@[56rem]/project-teaser:aspect-[12/5]');
    const formats = [...root.querySelectorAll('svg[data-teaser-format]')].map((svg) =>
      svg.getAttribute('data-teaser-format'),
    );
    expect(formats).toEqual(['compact', 'tile', 'hero']);
    root
      .querySelectorAll('svg[data-teaser-format]')
      .forEach((svg) => expect(svg.getAttribute('aria-hidden')).toBe('true'));
    // Genau EIN Bild (kein doppelter Download), mit Media-alt, lazy.
    const imgs = root.querySelectorAll('img');
    expect(imgs).toHaveLength(1);
    expect(imgs[0].getAttribute('alt')).toBe(image.alt);
    expect(imgs[0].getAttribute('loading')).toBe('lazy');
    expect(imgs[0].getAttribute('sizes')).toBe(TEASER_IMAGE_SIZES.tile);
    // Alle Text-Overlays sind aria-hidden — der Text steht als echter Text daneben.
    const visibleText = [...root.querySelectorAll('[aria-hidden="true"]')]
      .map((el) => el.textContent)
      .join(' ');
    expect(visibleText).toContain(mockCopy[locale].projectShowcase.teaser.planLabel);
    expect(visibleText).toContain(`P-042 · ${locale.toUpperCase()}`);
    const outsideHidden = [...root.querySelectorAll('span, p')].filter(
      (el) => !el.closest('[aria-hidden="true"]'),
    );
    expect(outsideHidden).toHaveLength(0);
    // Keine Alt-Design-Reste, keine Hex-/rgba-Farben: nur Palette-Klassen.
    expect(root.outerHTML).not.toMatch(/rgba\(|rounded|shadow-|#[0-9a-f]{6}/i);
  });

  it.each(LOCALES)('Teaser %s ohne Bild: typografische Plate, kein <img>', (locale) => {
    const root = renderTeaser(locale, false);
    expect(root.getAttribute('data-teaser-variant')).toBe('type');
    expect(root.querySelector('img')).toBeNull();
    expect(root.textContent).toContain(mockCopy[locale].projectShowcase.teaser.noImageLabel);
    expect(root.querySelectorAll('p.font-heading')).toHaveLength(3);
  });

  it.each(LOCALES)(
    'Listing %s: jede Kachel hat einen Teaser, Link-Name bleibt der Titel',
    (locale) => {
      const doc = parse(
        renderToStaticMarkup(
          createElement(ProjectShowcaseBlock, {
            block: projectShowcaseBlock,
            // Story-Asset ist unter Vitest leer → echtes Fixture-Bild einsetzen.
            view: {
              ...showcaseViewDefault,
              locale,
              items: showcaseViewDefault.items.map((item) =>
                item.cover ? { ...item, cover: projectFull.cover } : item,
              ),
            },
            basePath: `/${locale}/projects`,
            copy: mockCopy[locale].projectShowcase,
          }),
        ),
      );
      const links = doc.querySelectorAll('li h3 a');
      const teasers = doc.querySelectorAll('[data-project-teaser]');
      expect(teasers.length).toBe(showcaseViewDefault.items.length);
      links.forEach((link, index) => {
        expect(link.textContent).toBe(showcaseViewDefault.items[index].title);
      });
      // Featured-Kachel lädt den breiteren Ausschnitt; ohne Cover typografisch.
      expect(teasers[0].querySelector('img')?.getAttribute('sizes')).toBe(
        TEASER_IMAGE_SIZES.featuredTile,
      );
      const withoutCover = showcaseViewDefault.items.findIndex((item) => !item.cover);
      expect(teasers[withoutCover].getAttribute('data-teaser-variant')).toBe('type');
    },
  );

  it.each(LOCALES)('Detail %s: Hero-Teaser eager (priority), ohne Cover typografisch', (locale) => {
    const withImage = parse(
      renderToStaticMarkup(
        createElement(ProjectDetail, {
          project: { ...projectFull, locale },
          copy: mockCopy[locale].projectDetail,
        }),
      ),
    );
    const hero = withImage.querySelector('[data-project-teaser]')!;
    expect(hero.getAttribute('data-teaser-variant')).toBe('image');
    expect(hero.querySelector('img')?.getAttribute('loading')).not.toBe('lazy');
    expect(hero.querySelector('img')?.getAttribute('sizes')).toBe(TEASER_IMAGE_SIZES.hero);
    expect(withImage.querySelectorAll('h1')).toHaveLength(1);

    const without = parse(
      renderToStaticMarkup(
        createElement(ProjectDetail, {
          project: { ...projectMinimal, locale },
          copy: mockCopy[locale].projectDetail,
        }),
      ),
    );
    expect(
      without.querySelector('[data-project-teaser]')?.getAttribute('data-teaser-variant'),
    ).toBe('type');
  });
});
