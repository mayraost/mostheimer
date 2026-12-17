import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  LOCKUP,
  LOCKUP_BASELINE_1,
  LOCKUP_BASELINE_2,
  LOCKUP_BOX,
  LOCKUP_SUBLINE_Y,
  MARK,
  MARK_PALETTE_DARK,
  MARK_PALETTE_LIGHT,
  MARK_TOP_PAD,
  SUBLINE_INK,
  SUBLINE_SIZE,
  WORDMARK_INK,
} from '../../src/components/brand/markGeometry';

/**
 * Brand invariants.
 *
 * These guard the bugs that actually happened while rebuilding the logo, not
 * hypothetical ones:
 *
 *  - the subline was clipped to "WEB & APPLICATION A" because the viewBox was
 *    narrower than the text;
 *  - the subline rendered at 2 px in the header because the box was wide and
 *    the height was fixed;
 *  - the mark flipped to the neon palette in light mode and vanished.
 *
 * They are pure data checks — no DOM, no DB, no build.
 */

/** Colour slots that must match between `globals.css` and the TS palettes. */
const PALETTE_SLOTS = [
  'mLeft',
  'mRight',
  'oTop',
  'oBottom',
  'codeLeft',
  'codeSlash',
  'codeRight',
  'reticleA',
  'reticleB',
  'fold',
  'bridgeGap',
] as const;

describe('brand mark geometry', () => {
  it('keeps the subline inside every box that renders it', () => {
    // Measured advance widths (getBBox in Chromium with the loaded next/font
    // faces): Atkinson Hyperlegible Mono 600, 38 units, 796 units wide.
    const sublineRight = LOCKUP_TEXT_RIGHT + SUBLINE_INK.header;
    expect(LOCKUP_BOX.full.width).toBeGreaterThanOrEqual(sublineRight);
    expect(LOCKUP_BOX.display.width).toBeGreaterThanOrEqual(
      LOCKUP_TEXT_RIGHT + SUBLINE_INK.display,
    );

    // Vertical: descenders must fit under the baseline.
    expect(LOCKUP_BOX.full.height).toBeGreaterThan(LOCKUP_SUBLINE_Y);
    expect(LOCKUP_BOX.display.height).toBeGreaterThan(LOCKUP_SUBLINE_Y);
  });

  it('leaves the wordmark enough room in the compact box', () => {
    // OSTHEIMER (Schibsted Grotesk 700 at wordSize + tracking) is 625 units
    // wide. It was 1120 > viewBox 1078 (clipped) when 542 was still assumed.
    expect(LOCKUP_BOX.compact.width).toBeGreaterThanOrEqual(LOCKUP_TEXT_RIGHT + WORDMARK_INK);
  });

  it('fits the measured ink inside every box that renders it', () => {
    const wordRight = LOCKUP_TEXT_RIGHT - 2 + WORDMARK_INK;
    const subRight = (ink: number) => LOCKUP_TEXT_RIGHT + ink;
    expect(wordRight).toBeLessThanOrEqual(LOCKUP_BOX.compact.width);
    expect(wordRight).toBeLessThanOrEqual(LOCKUP_BOX.full.width);
    expect(wordRight).toBeLessThanOrEqual(LOCKUP_BOX.display.width);
    expect(subRight(SUBLINE_INK.header)).toBeLessThanOrEqual(LOCKUP_BOX.full.width);
    expect(subRight(SUBLINE_INK.display)).toBeLessThanOrEqual(LOCKUP_BOX.display.width);
  });

  it('uses the Plankopf font families and no retired ones in the lockup sources', () => {
    const root = path.resolve(__dirname, '../..');
    const files = [
      'src/components/brand/LogoLockup.tsx',
      'src/components/brand/LogoLockupMark.tsx',
      'scripts/brand-icons.ts',
      'src/public/logo-lockup.svg',
    ];
    for (const file of files) {
      const source = readFileSync(path.join(root, file), 'utf8');
      expect(source, file).not.toMatch(/space[ -_]?grotesk|jetbrains/i);
      expect(source, file).toMatch(/Schibsted Grotesk/);
      expect(source, file).toMatch(/Atkinson Hyperlegible Mono/);
    }
  });

  it('reserves headroom so the reticle is never clipped', () => {
    expect(MARK_TOP_PAD).toBeGreaterThan(0);
    const markBottom = MARK_TOP_PAD + MARK.height;
    expect(LOCKUP_BOX.compact.height).toBeGreaterThanOrEqual(markBottom);
  });

  it('orders the type stack top to bottom', () => {
    expect(LOCKUP_BASELINE_1).toBeLessThan(LOCKUP_BASELINE_2);
    expect(LOCKUP_BASELINE_2).toBeLessThan(LOCKUP_SUBLINE_Y);
    // The subline must clear the wordmark descender, not sit on it.
    expect(LOCKUP_SUBLINE_Y - LOCKUP_BASELINE_2).toBeGreaterThan(LOCKUP.subGap - 1);
  });

  it('sizes the header subline above the legibility floor', () => {
    // The `lg` header renders the lockup at 84 px; under 7 px is unreadable.
    const rendered = (SUBLINE_SIZE.header / LOCKUP_BOX.full.height) * 84;
    expect(rendered).toBeGreaterThan(7);
  });

  it('renders the wordmark at a readable size in both headers', () => {
    // Mobile lockup 48 px, desktop lockup 84 px. The wordmark must not shrink
    // below the 12 px mono labels that sit next to it in the header row.
    const mobile = (LOCKUP.wordSize / LOCKUP_BOX.compact.height) * 48;
    const desktop = (LOCKUP.wordSize / LOCKUP_BOX.full.height) * 84;
    expect(mobile).toBeGreaterThanOrEqual(12);
    expect(desktop).toBeGreaterThanOrEqual(18);
  });

  it('uses a distinct palette per theme, never the same object', () => {
    expect(MARK_PALETTE_DARK).not.toBe(MARK_PALETTE_LIGHT);
    for (const slot of PALETTE_SLOTS) {
      // At least one slot must differ, otherwise the light mode is a no-op.
      const dark = JSON.stringify(MARK_PALETTE_DARK[slot]);
      const light = JSON.stringify(MARK_PALETTE_LIGHT[slot]);
      if (slot === 'bridgeGap') continue;
      if (dark !== light) return;
    }
    throw new Error('dark and light palettes are identical');
  });

  it('keeps the light palette darker than the dark one on white', () => {
    /** Relative luminance of a hex colour (WCAG). */
    function luminance(hex: string): number {
      const rgb = [1, 3, 5].map((offset) => {
        const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    }

    const contrast = (a: string, b: string) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };

    // Dark-mode emerald on white is the worst case the light palette fixes:
    // measured 2.42:1, versus 3.4+:1 for the light-mode pair.
    expect(contrast(MARK_PALETTE_DARK.mLeft[1], '#F8FAFC')).toBeLessThan(3);
    expect(contrast(MARK_PALETTE_LIGHT.mLeft[1], '#F8FAFC')).toBeGreaterThan(3.4);
  });
});

/** Right edge of the wordmark origin, shared by the assertions above. */
const LOCKUP_TEXT_RIGHT = MARK.width + LOCKUP.gap + 2;
