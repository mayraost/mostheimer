import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import {
  BEYOND_WORK_STEPS,
  BeyondWorkBlock,
  toBeyondWorkFlow,
  type BeyondWorkBlockData,
} from '@/components/blocks/BeyondWorkBlock';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { beyondWorkBlock } from '@/stories/fixtures/plankopf';
import { mockCopy } from '@/stories/mockTranslations';

/**
 * BeyondWork (Gate 2, Task 5): Ablaufschema als geordnete Liste in fester
 * Reihenfolge, Linien/Passkreuz dekorativ, Rückfall über Linienart, kein
 * `signal`, keine Animation, keine hartkodierten Texte. Kein DB, kein Netz.
 */

const LOCALES: FrontendLocale[] = ['de', 'en'];

function render(block: BeyondWorkBlockData, locale: FrontendLocale = 'de'): Document {
  const html = renderToStaticMarkup(
    createElement(BeyondWorkBlock, { block, locale, copy: mockCopy[locale].beyondWork }),
  );
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
}

describe('toBeyondWorkFlow', () => {
  it('liefert die vier Schritte in fester Reihenfolge mit Labels aus der Copy', () => {
    const copy = mockCopy.de.beyondWork;
    const steps = toBeyondWorkFlow(beyondWorkBlock.de.flow, copy);
    expect(steps?.map((step) => step.key)).toEqual([...BEYOND_WORK_STEPS]);
    expect(steps?.map((step) => step.label)).toEqual([
      copy.triggerLabel,
      copy.conditionLabel,
      copy.actionLabel,
      copy.fallbackLabel,
    ]);
  });

  it('fehlt ein Schritt (leer oder Whitespace), gibt es kein Schema', () => {
    const copy = mockCopy.de.beyondWork;
    expect(toBeyondWorkFlow({ ...beyondWorkBlock.de.flow, condition: '  ' }, copy)).toBeNull();
    expect(toBeyondWorkFlow(undefined, copy)).toBeNull();
  });
});

describe('BeyondWorkBlock: SSR-Struktur', () => {
  it.each(LOCALES)(
    '%s: <ol aria-label=flowLabel> mit vier <li> in fester Reihenfolge',
    (locale) => {
      const copy = mockCopy[locale].beyondWork;
      const block = beyondWorkBlock[locale];
      const doc = render(block, locale);
      const ol = doc.querySelector('ol');
      expect(ol?.getAttribute('aria-label')).toBe(copy.flowLabel);
      const items = Array.from(ol?.children ?? []);
      expect(items.map((item) => item.tagName)).toEqual(['LI', 'LI', 'LI', 'LI']);
      expect(items.map((item) => item.getAttribute('data-bw-step'))).toEqual([
        ...BEYOND_WORK_STEPS,
      ]);
      const labels = [copy.triggerLabel, copy.conditionLabel, copy.actionLabel, copy.fallbackLabel];
      const texts = [
        block.flow.trigger,
        block.flow.condition,
        block.flow.action,
        block.flow.fallback,
      ];
      items.forEach((item, index) => {
        const ps = item.querySelectorAll('p');
        expect(ps[0]?.textContent).toBe(labels[index]);
        expect(ps[1]?.textContent).toBe(texts[index]);
      });
      expect(doc.querySelector('section')?.getAttribute('lang')).toBe(locale);
      expect(doc.querySelector('h2')?.textContent).toBe(block.heading);
    },
  );

  it('genau ein Passkreuz, am ersten Kasten; Linien und Kreuz sind aria-hidden', () => {
    const doc = render(beyondWorkBlock.de);
    const marks = doc.querySelectorAll('[data-bw="registration-mark"]');
    expect(marks).toHaveLength(1);
    expect(marks[0]?.closest('li')?.getAttribute('data-bw-step')).toBe('trigger');
    const connectors = Array.from(doc.querySelectorAll('[data-bw-connector]'));
    expect(connectors.map((c) => c.getAttribute('data-bw-connector'))).toEqual([
      'flow',
      'flow',
      'fallback',
    ]);
    for (const el of [...marks, ...connectors]) {
      expect(el.getAttribute('aria-hidden')).toBe('true');
    }
    // Verbindungen tragen keinen Text (nichts Sichtbares im Code).
    expect(connectors.every((c) => c.textContent === '')).toBe(true);
  });

  it('Rückfall über Linienart (gestrichelt), nicht über Farbe', () => {
    const doc = render(beyondWorkBlock.de);
    const fallback = doc.querySelector('[data-bw-step="fallback"]');
    expect(fallback?.className).toContain('border-dashed');
    const action = doc.querySelector('[data-bw-step="action"]');
    expect(action?.className).not.toContain('border-dashed');
    const path = doc.querySelector('[data-bw-connector="fallback"] > span');
    expect(path?.className).toContain('border-dashed');
  });

  it('kein signal, keine Animation, keine Radien/Schatten', () => {
    const html = renderToStaticMarkup(
      createElement(BeyondWorkBlock, {
        block: beyondWorkBlock.de,
        locale: 'de',
        copy: mockCopy.de.beyondWork,
      }),
    );
    expect(html).not.toMatch(/signal|animate-|transition|rounded|shadow|gradient/);
  });

  it('Prinzipien als Liste mit Haarlinien, Schlusszeile', () => {
    const block = beyondWorkBlock.de;
    const doc = render(block);
    const items = doc.querySelectorAll('[data-bw="principles"] > li');
    expect(items).toHaveLength(block.principles?.length ?? 0);
    items.forEach((item) => expect(item.className).toContain('border-line'));
    expect(doc.querySelector('[data-bw="closing"]')?.textContent).toBe(block.closing);
  });

  it('ohne Prinzipien und Schlusszeile: nur Schema, keine leeren Listen', () => {
    const doc = render({ ...beyondWorkBlock.de, principles: [], closing: null });
    expect(doc.querySelector('[data-bw="principles"]')).toBeNull();
    expect(doc.querySelector('[data-bw="closing"]')).toBeNull();
    expect(doc.querySelectorAll('ol > li')).toHaveLength(4);
  });

  it('höchstens vier Prinzipien; ohne Schema und Prinzipien rendert nichts', () => {
    const principles = Array.from({ length: 5 }, (_, i) => ({
      id: `p${i}`,
      title: `T${i}`,
      text: 'x',
    }));
    const doc = render({ ...beyondWorkBlock.de, principles });
    expect(doc.querySelectorAll('[data-bw="principles"] > li')).toHaveLength(4);

    const empty = renderToStaticMarkup(
      createElement(BeyondWorkBlock, {
        block: {
          ...beyondWorkBlock.de,
          flow: { ...beyondWorkBlock.de.flow, action: '' },
          principles: [],
        },
        locale: 'de',
        copy: mockCopy.de.beyondWork,
      }),
    );
    expect(empty).toBe('');
  });
});
