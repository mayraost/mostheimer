import { readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MarkDefs, MarkPaths } from '../../src/components/brand/MarkArtwork';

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
  type MarkPalette,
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

  it('keeps the Plankopf ink/sea assignment in both palettes', () => {
    const cases = [
      { name: 'light', p: MARK_PALETTE_LIGHT, ink: '#121C22', sea: '#29534C', paper: '#EEEFEA' },
      { name: 'dark', p: MARK_PALETTE_DARK, ink: '#E7EAE5', sea: '#8DB8AD', paper: '#10161A' },
    ];
    for (const { name, p, ink, sea, paper } of cases) {
      for (const stop of [...p.mLeft, ...p.mRight]) expect(stop, `${name} M`).toBe(ink);
      for (const stop of [...p.oTop, ...p.oBottom]) expect(stop, `${name} O`).toBe(sea);
      expect([p.codeLeft, p.codeSlash, p.codeRight], `${name} code`).toEqual([ink, ink, ink]);
      expect(p.reticleA, `${name} reticleA`).toBe(sea);
      expect(p.reticleB, `${name} reticleB`).toBe(ink);
      expect(p.bridgeGap, `${name} bridgeGap`).toBe(paper);
      expect(p.tileFill, `${name} tileFill`).toBe(paper);
    }
  });

  it('keeps every mark colour at >= 4.5:1 against its paper', () => {
    const slots = (p: MarkPalette): string[] => [
      ...p.mLeft,
      ...p.mRight,
      ...p.oTop,
      ...p.oBottom,
      p.codeLeft,
      p.codeSlash,
      p.codeRight,
      p.reticleA,
      p.reticleB,
      p.fold,
    ];
    for (const [name, palette, paper] of [
      ['light', MARK_PALETTE_LIGHT, '#EEEFEA'],
      ['dark', MARK_PALETTE_DARK, '#10161A'],
    ] as const) {
      for (const colour of slots(palette)) {
        expect(contrast(colour, paper), `${name} ${colour} on ${paper}`).toBeGreaterThanOrEqual(
          4.5,
        );
      }
    }
  });

  it('uses the Dark palette on the #10161A plate for static icons', () => {
    expect(MARK_PALETTE_DARK.tileFill).toBe('#10161A');
    expect(MARK_PALETTE_DARK.bridgeGap).toBe(MARK_PALETTE_DARK.tileFill);
  });

  it('mirrors the TS palettes in the --mark-* custom properties (:root = light, .dark = dark)', () => {
    const css = readFileSync(path.resolve(__dirname, '../../src/app/globals.css'), 'utf8');
    const scopes = {
      light: readMarkVars(css, /:root,\s*\.light\s*\{([^}]*--mark-m-left-0[^}]*)\}/),
      dark: readMarkVars(css, /\n\.dark\s*\{([^}]*--mark-m-left-0[^}]*)\}/),
    };
    const kebab = (slot: string) => slot.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    for (const [name, palette] of [
      ['light', MARK_PALETTE_LIGHT],
      ['dark', MARK_PALETTE_DARK],
    ] as const) {
      const vars = scopes[name];
      for (const slot of PALETTE_SLOTS) {
        const value = palette[slot];
        const expected = Array.isArray(value)
          ? (value as readonly string[]).map((v, i) => [`--mark-${kebab(slot)}-${i}`, v])
          : [[`--mark-${kebab(slot)}`, value as string]];
        for (const [prop, hex] of expected) {
          expect(vars.get(prop)?.toLowerCase(), `${name} ${prop}`).toBe(hex.toLowerCase());
        }
      }
    }
  });

  it('only references --mark-* properties that globals.css declares', () => {
    const css = readFileSync(path.resolve(__dirname, '../../src/app/globals.css'), 'utf8');
    const declared = new Set([
      ...readMarkVars(css, /:root,\s*\.light\s*\{([^}]*--mark-m-left-0[^}]*)\}/).keys(),
      ...readMarkVars(css, /\n\.dark\s*\{([^}]*--mark-m-left-0[^}]*)\}/).keys(),
    ]);
    const id = (slot: string) => `t-${slot}`;
    const mode = { type: 'css-vars' } as const;
    const markup = renderToStaticMarkup(
      createElement(
        'svg',
        null,
        createElement(MarkDefs, { id, mode }),
        createElement(MarkPaths, { id, mode }),
      ),
    );
    const used = new Set([...markup.matchAll(/var\((--mark-[a-z0-9-]+)\)/g)].map((m) => m[1]));
    expect(used.size).toBeGreaterThan(10);
    for (const prop of used) expect(declared.has(prop), prop).toBe(true);
  });

  it('contains no emerald/cyan neon in brand sources', () => {
    const root = path.resolve(__dirname, '../..');
    const files = [
      'src/components/brand/markGeometry.ts',
      'src/components/brand/MarkArtwork.tsx',
      'src/components/brand/LogoLockup.tsx',
      'src/components/brand/LogoLockupMark.tsx',
      'src/components/og/ogCard.tsx',
      'scripts/brand-icons.ts',
      'src/public/logo-lockup.svg',
      'src/app/icon.svg',
    ];
    const banned =
      /#10B981|#06B6D4|#059669|#0891b2|#34D399|#22D3EE|#0EA5E9|16,\s*185,\s*129|6,\s*182,\s*212/i;
    for (const file of files) {
      expect(readFileSync(path.join(root, file), 'utf8'), file).not.toMatch(banned);
    }
  });
});

/** Relative luminance of a hex colour (WCAG). */
function luminance(hex: string): number {
  const rgb = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** `--mark-*: value;` declarations of the first block matching `scope`. */
function readMarkVars(css: string, scope: RegExp): Map<string, string> {
  const body = scope.exec(css)?.[1] ?? '';
  const vars = new Map<string, string>();
  for (const match of body.matchAll(/(--mark-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    vars.set(match[1], match[2].trim());
  }
  return vars;
}

/** Right edge of the wordmark origin, shared by the assertions above. */
const LOCKUP_TEXT_RIGHT = MARK.width + LOCKUP.gap + 2;
