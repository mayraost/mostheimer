import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastLevel, contrastRatio, luminance } from '@/stories/foundations/colorMath';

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
