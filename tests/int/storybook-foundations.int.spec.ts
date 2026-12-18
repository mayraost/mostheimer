import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  contrastLevel,
  contrastRatio,
  luminance,
  parseColorWith,
  toHex,
} from '@/stories/foundations/colorMath';
import type { ColorProbeContext } from '@/stories/foundations/colorMath';

/**
 * Storybook-Werkbank (Gate 1, Task 8): Sidebar-Reihenfolge und die
 * Kontrast-Rechnung der `Foundations/Colors`-Story. Reiner Datei-/Funktionstest.
 */

const MAIN = readFileSync(path.join(process.cwd(), '.storybook/main.ts'), 'utf8');

describe('storySorts', () => {
  it('stellt Foundations vorn und Compositions direkt hinter Blocks', () => {
    const block = MAIN.slice(MAIN.indexOf('storySorts'));
    const order = [...block.slice(0, block.indexOf(']')).matchAll(/'([A-Za-z]+)'/g)].map(
      (match) => match[1],
    );
    expect(order).toEqual([
      'Foundations',
      'UI',
      'Blocks',
      'Compositions',
      'Chrome',
      'Features',
      'Brand',
      'Projects',
      'Layout',
    ]);
  });
});

describe('colorMath', () => {
  it('rechnet WCAG-Luminanz und Kontrast', () => {
    expect(luminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 5);
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 5);
    // ink auf paper (Tag), Werte wie in tests/int/theme-tokens.int.spec.ts
    expect(contrastRatio({ r: 0x12, g: 0x1c, b: 0x22 }, { r: 0xee, g: 0xef, b: 0xea })).toBeCloseTo(
      14.96,
      1,
    );
  });

  it('stuft die Schwellen ein', () => {
    expect(contrastLevel(7)).toBe('AAA');
    expect(contrastLevel(4.5)).toBe('AA');
    expect(contrastLevel(3)).toBe('AA groß');
    expect(contrastLevel(2.99)).toBe('Fail');
  });
});

/**
 * Fake-Canvas mit dem Verhalten, auf das `parseColorWith` baut: eine ungültige
 * Zuweisung an `fillStyle` wird still ignoriert, `fillRect` malt die aktuelle
 * Farbe (inkl. Alpha) in ein 1×1-Pixel, `clearRect` setzt es transparent.
 */
function fakeContext(known: Record<string, [number, number, number, number]>): ColorProbeContext {
  let style = '#000000';
  let pixel = [0, 0, 0, 0];
  return {
    get fillStyle() {
      return style;
    },
    set fillStyle(value) {
      if (typeof value === 'string' && value in known) style = value;
    },
    clearRect: () => {
      pixel = [0, 0, 0, 0];
    },
    fillRect: () => {
      pixel = [...known[style]];
    },
    getImageData: () => ({ data: pixel }),
  };
}

describe('parseColorWith', () => {
  const ctx = () =>
    fakeContext({
      '#ffffff': [255, 255, 255, 255],
      '#000000': [0, 0, 0, 255],
      'rgb(238, 239, 234)': [238, 239, 234, 255],
      'rgba(0, 0, 0, 0)': [0, 0, 0, 0],
      'rgba(41, 83, 76, 0.5)': [41, 83, 76, 128],
    });

  it('liefert sRGB für eine gültige, deckende Farbe', () => {
    expect(parseColorWith(ctx(), 'rgb(238, 239, 234)')).toEqual({ r: 238, g: 239, b: 234 });
  });

  it('liefert null für einen ungültigen String (statt des Sentinels)', () => {
    expect(parseColorWith(ctx(), 'var(--color-gibts-nicht)')).toBeNull();
    expect(parseColorWith(ctx(), '')).toBeNull();
  });

  it('liefert null für transparent und halbtransparent', () => {
    expect(parseColorWith(ctx(), 'rgba(0, 0, 0, 0)')).toBeNull();
    expect(parseColorWith(ctx(), 'rgba(41, 83, 76, 0.5)')).toBeNull();
  });

  it('erkennt die Sentinel-Farben selbst als gültig', () => {
    expect(parseColorWith(ctx(), '#000000')).toEqual({ r: 0, g: 0, b: 0 });
    expect(parseColorWith(ctx(), '#ffffff')).toEqual({ r: 255, g: 255, b: 255 });
  });
});

describe('toHex', () => {
  it('formatiert zweistellig und klein', () => {
    expect(toHex({ r: 0xee, g: 0xef, b: 0xea })).toBe('#eeefea');
    expect(toHex({ r: 1, g: 2, b: 3 })).toBe('#010203');
  });
});
