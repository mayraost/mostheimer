/**
 * Geometry of the MO precision-ribbon monogram — the single source of truth.
 *
 * Four surfaces draw this same mark and MUST NOT drift:
 *   1. `LogoLockupMark.tsx` / `LogoLockup.tsx` – inline SVG (header, full lockup)
 *   2. `src/components/og/ogCard.tsx`          – Satori OG card (paths only)
 *   3. `scripts/brand-icons.mjs`               – favicon.ico / icon.svg /
 *                                                apple-icon.png / PWA PNGs
 *
 * The monogram is authored in a 440 x 300 box (see `MARK`); consumers place it
 * via `MARK_TRANSFORM`, so the artwork is never re-traced.
 *
 * Palette is the Plankopf pair "Tinte und Nordsee": the M is ink, the O and the
 * reticle's top-left pair are sea. The ribbons are flat (all gradient stops
 * identical) — the faceting comes from the ribbon geometry, not from colour.
 * Two palettes exist — `MARK_PALETTE_LIGHT` (on paper `#EEEFEA`) and
 * `MARK_PALETTE_DARK` (the night edition, on paper `#10161A`) — that is the
 * whole light/dark story. Every colour is >= 4.5:1 against its own paper
 * (`tests/int/brand.int.spec.ts`).
 */

/** Monogram content box inside the source artwork. */
export const MARK = { x: 0, y: 0, width: 440, height: 300 } as const;

/** Vertical centre of the mark's ink, used to centre type against it. */
export const MARK_MID_Y = 154;

/** Path data of the monogram (coordinates relative to the 440 x 300 box). */
export const PATHS = {
  /** M — left ribbon half. */
  mLeft: 'M 34,232 L 54,252 L 68,252 L 68,120 L 126,184 L 126,134 L 56,56 L 34,56 Z',
  /** M — right ribbon half. */
  mRight: 'M 126,134 L 126,184 L 184,120 L 184,232 L 204,252 L 218,252 L 218,56 L 196,56 Z',
  /** M — 3D fold shadow in the centre valley. */
  mFold: '126,134 126,184 154,153',
  /** O — upper ribbon segment (sliced 45°). */
  oTop: 'M 248,230 L 230,212 L 230,96 L 270,56 L 346,56 L 368,78 L 344,102 L 332,90 L 284,90 L 264,110 L 264,198 L 272,206 Z',
  /** O — lower ribbon segment, separated by the 6px precision seam. */
  oBottom:
    'M 373,83 L 386,96 L 386,212 L 346,252 L 270,252 L 253,235 L 277,211 L 284,218 L 332,218 L 352,198 L 352,110 L 349,107 Z',
  /** Bridge M↔O — gap underlay (paper colour). */
  bridgeGap: '204,146 244,146 238,162 198,162',
  /** Bridge M↔O — gradient link on top of the gap. */
  bridgeLink: '206,149 242,149 238,159 202,159',
  /** `</>` code tag in the M's top notch. */
  codeLeft: '105,48 93,60 105,72',
  codeSlash: { x1: 131, y1: 45, x2: 121, y2: 75 },
  codeRight: '147,48 159,60 147,72',
} as const;

/** Broken 4-corner architectural reticle drawn *around* the monogram. */
export const RETICLE = {
  strokes: [
    '12,52 12,20 44,20',
    '12,256 12,288 44,288',
    '376,20 408,20 408,52',
    '376,288 408,288 408,256',
  ],
  squares: [
    { x: 9, y: 17 },
    { x: 9, y: 285 },
    { x: 405, y: 17 },
    { x: 405, y: 285 },
  ],
} as const;

/**
 * Colour slots of the mark. The `*[0..2]` entries are gradient stops
 * (top-left → bottom-right); `bridgeGap` must match whatever sits behind the
 * emblem, because it is the notch that separates M from O.
 */
export type MarkPalette = {
  mLeft: readonly [string, string, string];
  mRight: readonly [string, string, string];
  oTop: readonly [string, string, string];
  oBottom: readonly [string, string, string];
  codeLeft: string;
  codeSlash: string;
  codeRight: string;
  /** Reticle: top-left pair (sea) and bottom-right pair (ink). */
  reticleA: string;
  reticleB: string;
  fold: string;
  bridgeGap: string;
  /** App-tile plate (static icons only). */
  tileFill: string;
  tileStroke: string;
};

/**
 * Dark — the night edition: ink `#E7EAE5` and sea `#8DB8AD` on paper
 * `#10161A`. Static icons and the OG card always use this palette.
 */
export const MARK_PALETTE_DARK: MarkPalette = {
  mLeft: ['#E7EAE5', '#E7EAE5', '#E7EAE5'],
  mRight: ['#E7EAE5', '#E7EAE5', '#E7EAE5'],
  oTop: ['#8DB8AD', '#8DB8AD', '#8DB8AD'],
  oBottom: ['#8DB8AD', '#8DB8AD', '#8DB8AD'],
  codeLeft: '#E7EAE5',
  codeSlash: '#E7EAE5',
  codeRight: '#E7EAE5',
  reticleA: '#8DB8AD',
  reticleB: '#E7EAE5',
  /** Slate: the fold reads as a crease in the ribbon (slate token, night). */
  fold: '#A7B2AE',
  bridgeGap: '#10161A',
  tileFill: '#10161A',
  tileStroke: '#2B353A',
};

/**
 * Light — the day edition: ink `#121C22` and sea `#29534C` on paper `#EEEFEA`.
 */
export const MARK_PALETTE_LIGHT: MarkPalette = {
  mLeft: ['#121C22', '#121C22', '#121C22'],
  mRight: ['#121C22', '#121C22', '#121C22'],
  oTop: ['#29534C', '#29534C', '#29534C'],
  oBottom: ['#29534C', '#29534C', '#29534C'],
  codeLeft: '#121C22',
  codeSlash: '#121C22',
  codeRight: '#121C22',
  reticleA: '#29534C',
  reticleB: '#121C22',
  /** Slate: the fold reads as a crease in the ribbon (slate token, day). */
  fold: '#3F4C54',
  bridgeGap: '#EEEFEA',
  tileFill: '#EEEFEA',
  tileStroke: '#C5CBC6',
};

/**
 * Lockup typography and box math, in artwork units (mark height = 300).
 *
 * Three compositions exist because the subline is a *third* line and needs real
 * vertical room to stay legible:
 *
 *   compact  mark + wordmark                — small screens, header
 *   full     mark + wordmark + subline      — large screens, header
 *   display  the whole thing, large         — hero/footer/404 on wide layouts
 *
 * The header constraint drives every number here. Its bar is 64 px tall; a
 * 44 px type block inside it renders the subline at `subSize / boxHeight *
 * blockHeight` px. With a 21-unit subline in a 332-unit box that is ~2 px —
 * illegible. So `full` uses a *tight* box (no dead space under the mark) and a
 * proportionally larger subline, which lands around 8 px at 56–64 px.
 *
 * Wordmark metrics are measured against Schibsted Grotesk 700, not guessed
 * (see `WORDMARK_INK`).
 */
export const LOCKUP = {
  wordSize: 96,
  /** Divider gap between mark and type. */
  gap: 56,
  /** MAYRA baseline → OSTHEIMER baseline. */
  lineGap: 100,
  /** OSTHEIMER baseline → subline baseline. Clears the wordmark descender. */
  subGap: 48,
  /** Wordmark tracking. */
  tracking: 4,
  subTracking: 2.5,
  /** Divider bar between mark and type. */
  divider: { gap: 28, width: 2 },
} as const;

/**
 * Subline weight (Atkinson Hyperlegible Mono). 600 is the heaviest weight the
 * design uses for mono data; the wordmark stays Schibsted Grotesk 700.
 */
export const SUBLINE_WEIGHT = 600;

/** Subline type size per composition. */
export const SUBLINE_SIZE = {
  /** In the 300-unit display box, where the whole lockup is large. */
  display: 24,
  /**
   * Header composition. Deliberately oversized relative to the wordmark: the
   * subline is the smallest element in a bar that is only 80 px tall, so it
   * gets the extra units to land near 9 px instead of 5 px.
   */
  header: 38,
} as const;

/** Left edge of the mark's 440-unit box. */
const MARK_BOX_WIDTH = MARK.width;

/** Horizontal origin of the wordmark. */
export const LOCKUP_TEXT_X = MARK_BOX_WIDTH + LOCKUP.gap;

/** Vertical origin of the divider (centred on the mark). */
export const LOCKUP_DIVIDER_X = MARK_BOX_WIDTH + LOCKUP.divider.gap;

/** Vertical padding above the mark inside every lockup box (the reticle needs air). */
export const MARK_TOP_PAD = 12;

/** Wordmark baselines, derived so the two-line block is centred on the mark. */
const WORD_BLOCK_HEIGHT = LOCKUP.wordSize + LOCKUP.lineGap;
export const LOCKUP_BASELINE_1 =
  MARK_TOP_PAD + MARK_MID_Y - WORD_BLOCK_HEIGHT / 2 + LOCKUP.wordSize;
export const LOCKUP_BASELINE_2 = LOCKUP_BASELINE_1 + LOCKUP.lineGap;

/** Subline baseline, derived from the second wordmark line. */
export const LOCKUP_SUBLINE_Y = LOCKUP_BASELINE_2 + LOCKUP.subGap;

/**
 * ViewBox sizes.
 *
 * - `compact`: the mark box only (440 x 300) — mark + wordmark, small screens.
 * - `full`: mark box + the subline strip below it (header `lg` and up).
 * - `display`: the full lockup with the subline at its natural size, for large
 *   surfaces (404 chrome, OG, print).
 *
 * All three share the same 300-unit mark height, so a given box height renders
 * the mark at exactly the same size; only the type scales with the box.
 */
/**
 * Box width, measured rather than assumed.
 *
 * The subline is the widest element in the lockup (Atkinson Hyperlegible Mono
 * 600 at `SUBLINE_SIZE.header` is 796 units of advance width — it ends at
 * x≈1294, far past the mark's 440). A hardcoded 1000 once clipped it to
 * "WEB & APPLICATION A", and the values of the previous fonts (748 / 542,
 * historical: Space Grotesk / JetBrains Mono) clipped both after the swap.
 *
 * Measured with `getBBox()` / `getComputedTextLength()` in Chromium against the
 * loaded next/font faces (`//` + text, letter-spacing included); mono advance
 * does not vary with weight. Re-measure on every font or tracking change —
 * `tests/int/brand.int.spec.ts` fails if the ink no longer fits the viewBox.
 * The boxes add a small right margin so a font fallback cannot clip either.
 */
export const SUBLINE_INK = { header: 796, display: 530 } as const;
const BOX_RIGHT_PAD = 40;

/**
 * Vertical room below the subline baseline. A subline's descenders plus font
 * fallback need more than the nominal `0.35 × size` — the standalone SVG and
 * the in-app lockup both clipped the bottom of the text with the tighter value.
 */
const SUBLINE_BOTTOM_PAD = 1.6;

/** OSTHEIMER (Schibsted Grotesk 700, `wordSize` + tracking) measures 625 units. */
export const WORDMARK_INK = 625;

/** Widest content per composition. */
const CONTENT_RIGHT = Math.max(
  LOCKUP_TEXT_X + WORDMARK_INK,
  LOCKUP_TEXT_X + 2 + SUBLINE_INK.header,
);
/** Same for the display composition: the wordmark can be wider than its subline. */
const DISPLAY_RIGHT = Math.max(
  LOCKUP_TEXT_X + WORDMARK_INK,
  LOCKUP_TEXT_X + 2 + SUBLINE_INK.display,
);

export const LOCKUP_BOX = {
  /** No subline: the box ends where the wordmark ends, keeping the mark big. */
  compact: {
    width: LOCKUP_TEXT_X + WORDMARK_INK + BOX_RIGHT_PAD,
    height: MARK.height + MARK_TOP_PAD * 2,
  },
  full: {
    width: CONTENT_RIGHT + BOX_RIGHT_PAD,
    height: LOCKUP_SUBLINE_Y + SUBLINE_SIZE.header * SUBLINE_BOTTOM_PAD,
  },
  display: {
    width: DISPLAY_RIGHT + BOX_RIGHT_PAD,
    height: LOCKUP_SUBLINE_Y + SUBLINE_SIZE.display * SUBLINE_BOTTOM_PAD,
  },
} as const;

/** Copy of the subline, split so the `//` can carry its own colour. */
export const SUBLINE = { slash: '// ', text: 'WEB & APPLICATION ARCHITECT' } as const;
