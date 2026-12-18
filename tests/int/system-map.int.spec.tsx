import { act, createElement } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { SystemMapBlock, SYSTEM_MAP_NOSCRIPT_CSS } from '@/components/blocks/SystemMapBlock';
import { PageComposition } from '@/stories/compositions/PageComposition';
import {
  isRepeatedSystemMap,
  layerFromHash,
  nextLayerIndex,
  toLayerViews,
  type SystemMapBlockData,
} from '@/components/blocks/systemMapLogic';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { LAYER_KEYS } from '@/lib/layers';
import { systemMapBlock } from '@/stories/fixtures/plankopf';
import { mockCopy } from '@/stories/mockTranslations';

/**
 * SystemMap (Gate 2, Task 3): Tastaturlogik als reine Funktion, Sortierung
 * nach `LAYER_ORDER`, SSR-Struktur (Tablist/Panels/IDs), No-JS-CSS und eine
 * Hydration ohne Warnung (auch mit `<noscript>`). Kein DB, kein Netz.
 */

const LOCALES: FrontendLocale[] = ['de', 'en'];

function element(block: SystemMapBlockData, locale: FrontendLocale = 'de') {
  return createElement(SystemMapBlock, { block, locale, copy: mockCopy[locale].systemMap });
}

function render(block: SystemMapBlockData, locale: FrontendLocale = 'de'): Document {
  const html = renderToStaticMarkup(element(block, locale));
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
}

/** Datenreihenfolge absichtlich verdreht: data, core, edge, app. */
const shuffled: SystemMapBlockData = {
  ...systemMapBlock.de,
  layers: [3, 2, 0, 1].map((index) => (systemMapBlock.de.layers ?? [])[index]),
};

describe('nextLayerIndex', () => {
  it('Pfeile rechts/unten gehen vor und laufen am Ende um', () => {
    expect(nextLayerIndex(0, 'ArrowRight')).toBe(1);
    expect(nextLayerIndex(2, 'ArrowDown')).toBe(3);
    expect(nextLayerIndex(3, 'ArrowRight')).toBe(0);
    expect(nextLayerIndex(3, 'ArrowDown')).toBe(0);
  });

  it('Pfeile links/oben gehen zurück und laufen am Anfang um', () => {
    expect(nextLayerIndex(2, 'ArrowLeft')).toBe(1);
    expect(nextLayerIndex(1, 'ArrowUp')).toBe(0);
    expect(nextLayerIndex(0, 'ArrowLeft')).toBe(3);
    expect(nextLayerIndex(0, 'ArrowUp')).toBe(3);
  });

  it('Home/End springen an Anfang und Ende', () => {
    expect(nextLayerIndex(2, 'Home')).toBe(0);
    expect(nextLayerIndex(1, 'End')).toBe(LAYER_KEYS.length - 1);
  });

  it('andere Tasten werden nicht behandelt; count steuert den Umlauf', () => {
    expect(nextLayerIndex(1, 'Tab')).toBeNull();
    expect(nextLayerIndex(1, 'Enter')).toBeNull();
    expect(nextLayerIndex(1, 'a')).toBeNull();
    expect(nextLayerIndex(2, 'ArrowRight', 3)).toBe(0);
    expect(nextLayerIndex(0, 'ArrowRight', 0)).toBeNull();
  });
});

describe('toLayerViews / layerFromHash', () => {
  it('sortiert nach LAYER_ORDER, nicht nach Datenreihenfolge', () => {
    expect(toLayerViews(shuffled.layers).map((layer) => layer.key)).toEqual([...LAYER_KEYS]);
  });

  it('verwirft Dubletten (erste gewinnt) und unbekannte Schlüssel', () => {
    const rows = systemMapBlock.de.layers ?? [];
    const views = toLayerViews([
      rows[0],
      { ...rows[0], title: 'zweite Edge' },
      { ...rows[1], layer: 'kaputt' as 'app' },
    ]);
    expect(views.map((view) => [view.key, view.title])).toEqual([['edge', rows[0].title]]);
  });

  it('liest nur #layer-<key>', () => {
    expect(layerFromHash('#layer-core')).toBe('core');
    expect(layerFromHash('#layer-data')).toBe('data');
    expect(layerFromHash('#layer-nope')).toBeNull();
    expect(layerFromHash('#core')).toBeNull();
    expect(layerFromHash('')).toBeNull();
  });
});

describe('SystemMapBlock: SSR-Struktur', () => {
  it.each(LOCALES)('%s: Tablist mit vier Tabs in LAYER_ORDER, Namen aus der Copy', (locale) => {
    const doc = render(locale === 'de' ? shuffled : systemMapBlock[locale], locale);
    const tabs = [...doc.querySelectorAll('[role="tablist"] [role="tab"]')];
    expect(tabs.map((tab) => tab.id)).toEqual(LAYER_KEYS.map((key) => `layer-${key}-tab`));
    expect(tabs.map((tab) => tab.textContent)).toEqual(
      LAYER_KEYS.map((key) => mockCopy[locale].systemMap.layerNames[key]),
    );
    expect(doc.querySelector('section')?.getAttribute('lang')).toBe(locale);
  });

  it('SSR: erste Schicht aktiv, roving tabindex, Panels verknüpft', () => {
    const doc = render(shuffled);
    const tabs = [...doc.querySelectorAll('[role="tab"]')];
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1']);
    for (const key of LAYER_KEYS) {
      const panel = doc.getElementById(`layer-${key}`);
      expect(panel?.getAttribute('role')).toBe('tabpanel');
      expect(panel?.getAttribute('aria-labelledby')).toBe(`layer-${key}-tab`);
      expect(doc.getElementById(`layer-${key}-tab`)?.getAttribute('aria-controls')).toBe(
        `layer-${key}`,
      );
      // Deep-Link-Ziel genau einmal.
      expect(doc.querySelectorAll(`#layer-${key}`).length).toBe(1);
    }
  });

  it('aktiv = aria-selected + 2-px-signal-Marker; inaktive Panels unsichtbar, im selben Grid-Feld', () => {
    const doc = render(systemMapBlock.de);
    const markers = [...doc.querySelectorAll('[data-sm-marker]')];
    expect(markers[0].className).toContain('w-0.5');
    expect(markers[0].className).toContain('bg-signal');
    for (const idle of markers.slice(1)) {
      expect(idle.className).toContain('w-px');
      expect(idle.className).not.toContain('signal');
    }
    const panels = [...doc.querySelectorAll('[role="tabpanel"]')];
    for (const panel of panels) expect(panel.className).toContain('[grid-area:1/1]');
    expect(panels[0].className).not.toContain('invisible');
    for (const panel of panels.slice(1)) expect(panel.className).toContain('invisible');
    // Kein inert: das könnte der No-JS-Fallback nicht zurücknehmen.
    expect(doc.querySelector('[inert]')).toBeNull();
  });

  it('Tablist: Name = Überschrift, Hinweis per aria-describedby (sichtbar)', () => {
    const doc = render(systemMapBlock.de);
    const tablist = doc.querySelector('[role="tablist"]');
    const heading = doc.getElementById(tablist?.getAttribute('aria-labelledby') ?? '');
    expect(heading?.tagName).toBe('H2');
    expect(heading?.textContent).toBe(systemMapBlock.de.heading);
    const hint = doc.getElementById(tablist?.getAttribute('aria-describedby') ?? '');
    expect(hint?.textContent).toBe(mockCopy.de.systemMap.keyboardHint);
    expect(hint?.hasAttribute('hidden')).toBe(false);
  });

  it('Panel: Titel, Zusammenfassung, Belege als Liste mit evidenceLabel', () => {
    const doc = render(systemMapBlock.de);
    for (const row of systemMapBlock.de.layers ?? []) {
      const panel = doc.getElementById(`layer-${row.layer}`);
      expect(panel?.querySelector('h3')?.textContent).toBe(row.title);
      expect(panel?.textContent).toContain(row.summary);
      const list = panel?.querySelector('ul');
      const label = doc.getElementById(list?.getAttribute('aria-labelledby') ?? '');
      expect(label?.textContent).toBe(mockCopy.de.systemMap.evidenceLabel);
      expect([...(list?.querySelectorAll('li') ?? [])].map((li) => li.textContent)).toEqual(
        (row.evidence ?? []).map((item) => item.text),
      );
    }
  });

  it('ohne Belege keine leere Liste; ohne Schichten kein Block', () => {
    const rows = systemMapBlock.de.layers ?? [];
    const doc = render({
      ...systemMapBlock.de,
      layers: rows.map((row) => ({ ...row, evidence: [] })),
    });
    expect(doc.querySelectorAll('ul').length).toBe(0);
    expect(renderToStaticMarkup(element({ ...systemMapBlock.de, layers: [] }))).toBe('');
  });

  it('Anker-Ziel: kein scroll-mt-24 zusätzlich zum globalen scroll-padding-top', () => {
    // `html { scroll-padding-top: 6rem }` addiert sich zu `scroll-margin-top`;
    // `scroll-mt-24` legte `#layer-<key>` auf 192 px statt ~96–112 px.
    for (const panel of render(systemMapBlock.de).querySelectorAll('[role="tabpanel"]')) {
      expect(panel.className).not.toMatch(/(^|\s)scroll-mt-/);
      expect(panel.className.split(/\s+/)).toContain('lg:scroll-mt-4');
    }
  });
});

describe('SystemMapBlock: No-JS-Fallback', () => {
  it('noscript-Style blendet Tabs aus und zeigt alle Panels gestapelt mit listLabel', () => {
    const html = renderToStaticMarkup(element(systemMapBlock.de));
    expect(html).toContain(`<noscript><style>${SYSTEM_MAP_NOSCRIPT_CSS}</style></noscript>`);
    expect(SYSTEM_MAP_NOSCRIPT_CSS).toContain('[data-sm="tabs"]{display:none}');
    expect(SYSTEM_MAP_NOSCRIPT_CSS).toContain('[data-sm="list-label"]{display:block}');
    expect(SYSTEM_MAP_NOSCRIPT_CSS).toContain('[data-sm-panel]{grid-area:auto;visibility:visible}');
    const doc = render(systemMapBlock.de);
    const label = doc.querySelector('[data-sm="list-label"]');
    expect(label?.textContent).toBe(mockCopy.de.systemMap.listLabel);
    expect(label?.hasAttribute('hidden')).toBe(false);
    expect(label?.className.split(' ')).toContain('hidden');
    // Die Selektoren treffen echtes Markup.
    expect(doc.querySelector('[data-system-map] [data-sm="tabs"] [role="tablist"]')).not.toBeNull();
    expect(doc.querySelectorAll('[data-system-map] [data-sm-panel]').length).toBe(4);
  });
});

describe('SystemMapBlock: Hydration', () => {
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
    window.history.replaceState(null, '', window.location.pathname);
    document.body.innerHTML = '';
  });

  async function hydrate(hash: string) {
    window.history.replaceState(null, '', `${window.location.pathname}${hash}`);
    const container = document.createElement('div');
    container.innerHTML = renderToString(element(systemMapBlock.de));
    document.body.appendChild(container);
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const recoverable: unknown[] = [];
    await act(async () => {
      roots.push(
        hydrateRoot(container, element(systemMapBlock.de), {
          onRecoverableError: (error) => recoverable.push(error),
        }),
      );
    });
    const logged = errors.mock.calls.map((call) => String(call[0]));
    errors.mockRestore();
    return { container, logged, recoverable };
  }

  const selected = (container: HTMLElement) =>
    [...container.querySelectorAll('[role="tab"]')]
      .filter((tab) => tab.getAttribute('aria-selected') === 'true')
      .map((tab) => tab.id);

  it('hydriert ohne Warnung (inkl. <noscript>)', async () => {
    const { container, logged, recoverable } = await hydrate('');
    expect(recoverable).toEqual([]);
    expect(logged).toEqual([]);
    expect(selected(container)).toEqual(['layer-edge-tab']);
  });

  it('Deep Link #layer-core wählt nach dem Mount Core, ohne Mismatch', async () => {
    const { container, logged, recoverable } = await hydrate('#layer-core');
    expect(recoverable).toEqual([]);
    expect(logged).toEqual([]);
    expect(selected(container)).toEqual(['layer-core-tab']);
    expect(container.querySelector('#layer-core')?.className).not.toContain('invisible');
  });

  it('hashchange wählt die Schicht; Tastatur danach wieder', async () => {
    const { container } = await hydrate('');
    await act(async () => {
      window.history.replaceState(null, '', `${window.location.pathname}#layer-data`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(selected(container)).toEqual(['layer-data-tab']);
    const dataTab = container.querySelector<HTMLButtonElement>('#layer-data-tab');
    await act(async () => {
      dataTab?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    });
    expect(selected(container)).toEqual(['layer-edge-tab']);
    expect(document.activeElement?.id).toBe('layer-edge-tab');
    await act(async () => {
      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      );
    });
    expect(selected(container)).toEqual(['layer-data-tab']);
    expect(container.querySelector('#layer-data-tab')?.getAttribute('tabindex')).toBe('0');
  });

  it('Klick schreibt #layer-<key> per replaceState: kein History-Eintrag, kein hashchange', async () => {
    const { container } = await hydrate('');
    const historyLength = window.history.length;
    const hashchange = vi.fn();
    window.addEventListener('hashchange', hashchange);
    await act(async () => {
      container.querySelector<HTMLButtonElement>('#layer-app-tab')?.click();
    });
    window.removeEventListener('hashchange', hashchange);
    expect(window.location.hash).toBe('#layer-app');
    expect(window.history.length).toBe(historyLength);
    expect(hashchange).not.toHaveBeenCalled();
    expect(selected(container)).toEqual(['layer-app-tab']);
    // Tastatur schreibt ebenso (und der Store bleibt konsistent).
    container.querySelector<HTMLButtonElement>('#layer-app-tab')?.focus();
    await act(async () => {
      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      );
    });
    expect(window.location.hash).toBe('#layer-data');
    expect(selected(container)).toEqual(['layer-data-tab']);
  });

  it('popstate (Zurück/Vor ohne hashchange) wählt die Schicht', async () => {
    const { container } = await hydrate('');
    await act(async () => {
      window.history.replaceState(null, '', `${window.location.pathname}#layer-core`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(selected(container)).toEqual(['layer-core-tab']);
  });

  it('Navigation API currententrychange (Next-pushState auf derselben Seite) wählt die Schicht', async () => {
    const target = new EventTarget();
    Object.defineProperty(window, 'navigation', { value: target, configurable: true });
    try {
      const { container } = await hydrate('');
      await act(async () => {
        window.history.pushState(null, '', `${window.location.pathname}#layer-data`);
        target.dispatchEvent(new Event('currententrychange'));
      });
      expect(selected(container)).toEqual(['layer-data-tab']);
    } finally {
      Reflect.deleteProperty(window, 'navigation');
    }
  });

  it('Fokus im alten Panel wandert bei Hash-Wechsel auf den neuen Tab', async () => {
    const { container } = await hydrate('');
    container.querySelector<HTMLElement>('#layer-edge')?.focus();
    expect(document.activeElement?.id).toBe('layer-edge');
    await act(async () => {
      window.history.replaceState(null, '', `${window.location.pathname}#layer-core`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(document.activeElement?.id).toBe('layer-core-tab');
  });

  it('Fokus außerhalb der Karte bleibt beim Hash-Wechsel, wo er ist', async () => {
    const { container } = await hydrate('');
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();
    await act(async () => {
      window.history.replaceState(null, '', `${window.location.pathname}#layer-core`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(selected(container)).toEqual(['layer-core-tab']);
    expect(document.activeElement).toBe(outside);
  });
});

describe('Nur die erste Systemkarte pro Seite', () => {
  it('isRepeatedSystemMap', () => {
    const layout = [
      { blockType: 'planHero' },
      { blockType: 'systemMap' },
      { blockType: 'tradeOffs' },
      { blockType: 'systemMap' },
    ];
    expect(layout.map((_, index) => isRepeatedSystemMap(layout, index))).toEqual([
      false,
      false,
      false,
      true,
    ]);
  });

  it('Komposition mit zwei Systemkarten rendert die Deep-Link-IDs genau einmal', () => {
    const html = renderToStaticMarkup(
      createElement(PageComposition, {
        blocks: [systemMapBlock.de, { ...systemMapBlock.de, id: 'sm-de-2' }],
        variant: 'compact',
        locale: 'de',
      }),
    );
    const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
    for (const key of LAYER_KEYS) expect(doc.querySelectorAll(`#layer-${key}`).length).toBe(1);
    expect(doc.querySelectorAll('[role="tablist"]').length).toBe(1);
  });
});
