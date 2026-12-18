import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { StatusBlock } from '@/components/blocks/StatusBlock';
import { statusBlockDefault } from '@/stories/fixtures/blocksA';

/**
 * Alt-StatusBlock (bleibt bis Gate 4 auf der Startseite). Gemessen 18.12.2026 im
 * Standalone bei 1024 px: die Badge-Zeile (lange Rollenzeile aus dem CMS) nahm die
 * linke Spalte auf ihre volle Breite, die Beschreibung blieb als ~170-px-Streifen
 * übrig, die Themenliste lief überlappend aus der Karte (scrollWidth 990 > 958).
 */
describe('StatusBlock: linke Spalte begrenzt', () => {
  it('kappt die Badge-/Titelspalte ab lg, damit die Beschreibung Platz behält', () => {
    const html = renderToStaticMarkup(
      createElement(StatusBlock, { block: statusBlockDefault, copy: { gaugeLabel: 'Signal' } }),
    );
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const left = doc.querySelector('.lg\\:border-r');
    expect(left?.className).toMatch(/\blg:max-w-\[40%\]/);
    expect(left?.className).toMatch(/\bmin-w-0\b/);
  });

  it('trennt lange Titelwörter statt sie abzuschneiden (320 px + large-font)', () => {
    // „Einzelentscheidungen“ in Schibsted: 180 px Wort, 152 px Spalte → abgeschnitten.
    const html = renderToStaticMarkup(
      createElement(StatusBlock, { block: statusBlockDefault, copy: { gaugeLabel: 'Signal' } }),
    );
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const title = doc.querySelector('p.font-heading');
    expect(title?.className).toMatch(/\bbreak-words\b/);
    expect(title?.className).toMatch(/\bhyphens-auto\b/);
  });
});
