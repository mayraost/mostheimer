import { act, createElement } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { TradeOffsBlock, TRADE_OFFS_NOSCRIPT_CSS } from '@/components/blocks/TradeOffsBlock';
import { TopicMatrixBlock, topicMatrixCta } from '@/components/blocks/TopicMatrixBlock';
import {
  TRADE_OFF_LEVELS,
  nextLevelIndex,
  toTradeOffPairViews,
  type TradeOffsBlockData,
} from '@/components/blocks/tradeOffsLogic';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import {
  topicMatrixBlock,
  topicMatrixContactBlock,
  tradeOffsBlock,
  type TopicMatrixBlockData,
} from '@/stories/fixtures/plankopf';
import { mockCopy } from '@/stories/mockTranslations';

/**
 * TradeOffs + TopicMatrix (Gate 2, Task 4): Schalter-Tastatur als reine
 * Funktion, SSR-Struktur (Radiogruppe, Stapel im selben Grid-Feld), No-JS-CSS,
 * Hydration + Umschalten, CTA nur bei Label + sicherem Link. Kein DB, kein Netz.
 */

const LOCALES: FrontendLocale[] = ['de', 'en'];

function parse(html: string): Document {
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
}

function tradeOffs(block: TradeOffsBlockData, locale: FrontendLocale = 'de') {
  return createElement(TradeOffsBlock, { block, locale, copy: mockCopy[locale].tradeOffs });
}

function topicMatrix(block: TopicMatrixBlockData, locale: FrontendLocale = 'de') {
  return createElement(TopicMatrixBlock, { block, locale, copy: mockCopy[locale].topicMatrix });
}

describe('nextLevelIndex (Radiogruppe)', () => {
  it('Pfeile vor/zurück mit Umlauf über zwei Ebenen', () => {
    expect(nextLevelIndex(0, 'ArrowRight')).toBe(1);
    expect(nextLevelIndex(0, 'ArrowDown')).toBe(1);
    expect(nextLevelIndex(1, 'ArrowRight')).toBe(0);
    expect(nextLevelIndex(1, 'ArrowLeft')).toBe(0);
    expect(nextLevelIndex(0, 'ArrowLeft')).toBe(1);
    expect(nextLevelIndex(0, 'ArrowUp')).toBe(1);
  });

  it('Home/End; andere Tasten nicht behandelt', () => {
    expect(nextLevelIndex(1, 'Home')).toBe(0);
    expect(nextLevelIndex(0, 'End')).toBe(TRADE_OFF_LEVELS.length - 1);
    expect(nextLevelIndex(0, 'Tab')).toBeNull();
    expect(nextLevelIndex(0, ' ')).toBeNull();
    expect(nextLevelIndex(0, 'Enter')).toBeNull();
    expect(nextLevelIndex(0, 'ArrowRight', 0)).toBeNull();
  });
});

describe('toTradeOffPairViews', () => {
  it('übernimmt Pole und Ebenen, leeres changeMind → null, Paare ohne Pol fallen weg', () => {
    const rows = tradeOffsBlock.de.pairs ?? [];
    const views = toTradeOffPairViews([
      rows[0],
      { ...rows[1], code: { stance: 'S', changeMind: '  ' } },
      { ...rows[2], poleB: ' ' },
    ]);
    expect(views.map((view) => view.poleA)).toEqual([rows[0].poleA, rows[1].poleA]);
    expect(views[0].levels.team.stance).toBe(rows[0].team.stance);
    expect(views[1].levels.code).toEqual({ stance: 'S', changeMind: null });
  });
});

describe('TradeOffsBlock: SSR', () => {
  it.each(LOCALES)('%s: Radiogruppe mit zwei Optionen aus der Copy, Code aktiv', (locale) => {
    const doc = parse(renderToStaticMarkup(tradeOffs(tradeOffsBlock[locale], locale)));
    const copy = mockCopy[locale].tradeOffs;
    const group = doc.querySelector('[role="radiogroup"]');
    expect(doc.getElementById(group?.getAttribute('aria-labelledby') ?? '')?.textContent).toBe(
      copy.levelGroupLabel,
    );
    const radios = [...doc.querySelectorAll('[role="radio"]')];
    expect(radios.map((radio) => radio.textContent)).toEqual([copy.levelCode, copy.levelTeam]);
    expect(radios.map((radio) => radio.getAttribute('aria-checked'))).toEqual(['true', 'false']);
    expect(radios.map((radio) => radio.getAttribute('tabindex'))).toEqual(['0', '-1']);
    expect(doc.querySelector('section')?.getAttribute('lang')).toBe(locale);
  });

  it('aktiv = aria-checked + 2-px-Tinte-Marker, kein signal', () => {
    const html = renderToStaticMarkup(tradeOffs(tradeOffsBlock.de));
    const doc = parse(html);
    const [active, idle] = [...doc.querySelectorAll('[data-to-marker]')];
    expect(active.className).toContain('h-0.5');
    expect(active.className).toContain('bg-ink');
    expect(idle.className).toContain('bg-transparent');
    expect(html).not.toContain('signal');
  });

  it('jedes Paar: Zähler, Wortpaar als h3, Maßlinie aria-hidden, beide Ebenen im selben Grid-Feld', () => {
    const doc = parse(renderToStaticMarkup(tradeOffs(tradeOffsBlock.de)));
    const pairs = tradeOffsBlock.de.pairs ?? [];
    const items = [...doc.querySelectorAll('ol > li')];
    expect(items.length).toBe(pairs.length);
    items.forEach((item, index) => {
      const pair = pairs[index];
      expect(item.textContent).toContain(`${mockCopy.de.tradeOffs.pairLabel} ${index + 1}`);
      const heading = item.querySelector('h3');
      expect(heading?.textContent).toBe(`${pair.poleA} — ${pair.poleB}`);
      expect(item.querySelector('[data-to="measure"]')?.getAttribute('aria-hidden')).toBe('true');
      const levels = [...item.querySelectorAll('[data-to-level]')];
      expect(levels.map((level) => level.getAttribute('data-to-level'))).toEqual(['code', 'team']);
      for (const level of levels) expect(level.className).toContain('[grid-area:1/1]');
      expect(levels[0].className).not.toContain('invisible');
      expect(levels[1].className).toContain('invisible');
      expect(levels[0].textContent).toContain(pair.code.stance);
      expect(levels[1].textContent).toContain(pair.team.stance);
      expect(levels[0].querySelectorAll('dt')[1]?.textContent).toBe(
        mockCopy.de.tradeOffs.changeMindLabel,
      );
    });
    expect(doc.querySelector('[inert]')).toBeNull();
  });

  it('ohne changeMind kein leeres Label; ohne Paare kein Block', () => {
    const pairs = tradeOffsBlock.de.pairs ?? [];
    const doc = parse(
      renderToStaticMarkup(
        tradeOffs({
          ...tradeOffsBlock.de,
          pairs: [{ ...pairs[0], code: { stance: 'Nur Haltung', changeMind: null } }],
        }),
      ),
    );
    expect(doc.querySelector('[data-to-level="code"]')?.querySelectorAll('dt').length).toBe(1);
    expect(renderToStaticMarkup(tradeOffs({ ...tradeOffsBlock.de, pairs: [] }))).toBe('');
  });

  it('No-JS: noscript-Style blendet Schalter aus und stapelt beide Ebenen sichtbar', () => {
    const html = renderToStaticMarkup(tradeOffs(tradeOffsBlock.de));
    expect(html).toContain(`<noscript><style>${TRADE_OFFS_NOSCRIPT_CSS}</style></noscript>`);
    expect(TRADE_OFFS_NOSCRIPT_CSS).toContain('[data-to="switch"]{display:none}');
    expect(TRADE_OFFS_NOSCRIPT_CSS).toContain('[data-to-level]{grid-area:auto;visibility:visible}');
    const doc = parse(html);
    expect(doc.querySelector('[data-trade-offs] [data-to="switch"] [role="radiogroup"]')).not.toBe(
      null,
    );
    // Jede Ebene trägt ihren Namen, damit die gestapelte Fassung lesbar bleibt.
    const levels = [...doc.querySelectorAll('[data-trade-offs] [data-to-level]')];
    expect(levels.length).toBe((tradeOffsBlock.de.pairs ?? []).length * 2);
    expect(levels[0].textContent).toContain(mockCopy.de.tradeOffs.levelCode);
    expect(levels[1].textContent).toContain(mockCopy.de.tradeOffs.levelTeam);
  });
});

describe('TradeOffsBlock: Hydration und Schalter', () => {
  const actFlag = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const previousActFlag = actFlag.IS_REACT_ACT_ENVIRONMENT;
  beforeAll(() => {
    actFlag.IS_REACT_ACT_ENVIRONMENT = true;
  });
  afterAll(() => {
    actFlag.IS_REACT_ACT_ENVIRONMENT = previousActFlag;
  });

  const roots: Root[] = [];
  afterEach(() => {
    act(() => {
      for (const root of roots.splice(0)) root.unmount();
    });
    document.body.innerHTML = '';
  });

  async function hydrate() {
    const container = document.createElement('div');
    container.innerHTML = renderToString(tradeOffs(tradeOffsBlock.de));
    document.body.appendChild(container);
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const recoverable: unknown[] = [];
    await act(async () => {
      roots.push(
        hydrateRoot(container, tradeOffs(tradeOffsBlock.de), {
          onRecoverableError: (error) => recoverable.push(error),
        }),
      );
    });
    const logged = errors.mock.calls.map((call) => String(call[0]));
    errors.mockRestore();
    return { container, logged, recoverable };
  }

  const checked = (container: HTMLElement) =>
    [...container.querySelectorAll('[role="radio"]')].map((radio) =>
      radio.getAttribute('aria-checked'),
    );
  const visibleLevels = (container: HTMLElement) =>
    [...container.querySelectorAll('[data-to-level]')]
      .filter((level) => !level.className.includes('invisible'))
      .map((level) => level.getAttribute('data-to-level'));

  async function key(name: string) {
    await act(async () => {
      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true }),
      );
    });
  }

  it('hydriert ohne Warnung (inkl. <noscript>)', async () => {
    const { container, logged, recoverable } = await hydrate();
    expect(recoverable).toEqual([]);
    expect(logged).toEqual([]);
    expect(checked(container)).toEqual(['true', 'false']);
  });

  it('Pfeile/Home/End schalten ALLE Paare gleichzeitig, Fokus wandert mit (roving)', async () => {
    const { container } = await hydrate();
    const pairCount = (tradeOffsBlock.de.pairs ?? []).length;
    const radios = [...container.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    radios[0].focus();

    await key('ArrowRight');
    expect(checked(container)).toEqual(['false', 'true']);
    expect(document.activeElement).toBe(radios[1]);
    expect(radios.map((radio) => radio.tabIndex)).toEqual([-1, 0]);
    expect(visibleLevels(container)).toEqual(Array(pairCount).fill('team'));

    await key('ArrowDown');
    expect(document.activeElement).toBe(radios[0]);
    expect(visibleLevels(container)).toEqual(Array(pairCount).fill('code'));

    await key('End');
    expect(document.activeElement).toBe(radios[1]);
    await key('Home');
    expect(document.activeElement).toBe(radios[0]);
    expect(checked(container)).toEqual(['true', 'false']);

    await key('Tab');
    expect(checked(container)).toEqual(['true', 'false']);
  });

  it('Klick wählt die Ebene', async () => {
    const { container } = await hydrate();
    await act(async () => {
      container.querySelectorAll<HTMLButtonElement>('[role="radio"]')[1]?.click();
    });
    expect(checked(container)).toEqual(['false', 'true']);
    expect(new Set(visibleLevels(container))).toEqual(new Set(['team']));
  });
});

describe('TopicMatrixBlock', () => {
  it.each(LOCALES)('%s: zwei Listen unter ihren Überschriften', (locale) => {
    const block = topicMatrixBlock[locale];
    const copy = mockCopy[locale].topicMatrix;
    const doc = parse(renderToStaticMarkup(topicMatrix(block, locale)));
    const lists = [...doc.querySelectorAll('ul')];
    expect(lists.length).toBe(2);
    const labels = lists.map(
      (list) => doc.getElementById(list.getAttribute('aria-labelledby') ?? '')?.textContent,
    );
    expect(labels).toEqual([copy.offeredLabel, copy.notOfferedLabel]);
    expect(lists[0].querySelectorAll('li').length).toBe((block.offered ?? []).length);
    expect(lists[1].querySelectorAll('li').length).toBe((block.notOffered ?? []).length);
    expect(doc.querySelector('section')?.getAttribute('lang')).toBe(locale);
  });

  it('„Nicht im Angebot“ nicht nur über Farbe: Icon je Eintrag + gestrichelte Linie', () => {
    const doc = parse(renderToStaticMarkup(topicMatrix(topicMatrixBlock.de)));
    const items = [...doc.querySelectorAll('[data-tm="not-offered"] li')];
    for (const item of items) {
      expect(item.querySelector('[data-tm="not-offered-mark"]')?.getAttribute('aria-hidden')).toBe(
        'true',
      );
      expect(item.className).toContain('border-dashed');
    }
    expect(doc.querySelector('[data-tm="offered"] [data-tm="not-offered-mark"]')).toBeNull();
    expect(doc.querySelector('[data-tm="offered"] li')?.className).not.toContain('border-dashed');
  });

  it('CTA nur bei Label UND sicherem Link', () => {
    expect(topicMatrixCta('Zum Austausch', '/de/contact')).toEqual({
      text: 'Zum Austausch',
      href: '/de/contact',
    });
    expect(topicMatrixCta('Zum Austausch', null)).toBeNull();
    expect(topicMatrixCta(null, '/de/contact')).toBeNull();
    expect(topicMatrixCta('  ', '/de/contact')).toBeNull();
    expect(topicMatrixCta('Zum Austausch', 'javascript:alert(1)')).toBeNull();

    const withCta = parse(renderToStaticMarkup(topicMatrix(topicMatrixBlock.de)));
    const link = withCta.querySelector('a');
    expect(link?.getAttribute('href')).toBe(topicMatrixBlock.de.ctaLink);
    expect(link?.textContent).toBe(topicMatrixBlock.de.ctaLabel);

    const without = parse(renderToStaticMarkup(topicMatrix(topicMatrixContactBlock.de)));
    expect(without.querySelector('a')).toBeNull();
    const onlyLabel = parse(
      renderToStaticMarkup(topicMatrix({ ...topicMatrixBlock.de, ctaLink: null })),
    );
    expect(onlyLabel.querySelector('a')).toBeNull();
    const unsafe = parse(
      renderToStaticMarkup(topicMatrix({ ...topicMatrixBlock.de, ctaLink: 'javascript:x' })),
    );
    expect(unsafe.querySelector('a')).toBeNull();
  });

  it('leere Spalte entfällt; ohne Themen kein Block', () => {
    const doc = parse(
      renderToStaticMarkup(topicMatrix({ ...topicMatrixBlock.de, notOffered: [] })),
    );
    expect(doc.querySelector('[data-tm="not-offered"]')).toBeNull();
    expect(doc.querySelectorAll('ul').length).toBe(1);
    expect(
      renderToStaticMarkup(topicMatrix({ ...topicMatrixBlock.de, offered: [], notOffered: [] })),
    ).toBe('');
  });
});
