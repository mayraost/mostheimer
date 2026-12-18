/**
 * Geometry decisions of the project teaser ("Planblatt").
 *
 * The teaser replaces the pre-rendered cover image of a project tile and of the
 * detail hero: the browser draws it from DATA (SVG lines + HTML labels + one
 * `next/image` plate), so theme (CSS variables) and locale (copy) are applied
 * at render time and a project without an upload still gets a full teaser.
 *
 * CONTAINER-DRIVEN: the teaser has no "tile vs hero" prop. It ships all three
 * FORMATS in the SSR markup and CSS container queries on the named container
 * `project-teaser` pick one by the teaser's own inline size:
 *
 * | format    | container width  | aspect | density                                      |
 * | --------- | ---------------- | ------ | -------------------------------------------- |
 * | `compact` | < 22rem          | 16:9   | plate + sheet/title cells, no parts/dims     |
 * | `tile`    | 22rem – < 56rem  | 16:9   | plate, dimension chains, parts list, 4 cells |
 * | `hero`    | ≥ 56rem          | 12:5   | wide plate, parts + title block in a column  |
 *
 * The thresholds live in `TEASER_BREAKPOINTS` and are mirrored as literal
 * Tailwind classes in `ProjectTeaser.tsx` (Tailwind only sees literal class
 * names) — `project-teaser.int.spec.tsx` keeps both in sync.
 *
 * PURE and import-free (no React, no `next/*`): every decision that can be
 * tested lives here, the renderer only draws.
 *
 * Coordinates are SVG user units of a fixed viewBox per format; HTML layers
 * use the same rectangles in percent. The box is an `aspect-ratio` box whose
 * height depends only on its width → the geometry is final in the SSR markup
 * and independent of theme, locale, font loading and `large-font`.
 */

export type TeaserFormat = 'compact' | 'tile' | 'hero';

export const TEASER_FORMATS: readonly TeaserFormat[] = ['compact', 'tile', 'hero'];

/** Container inline-size thresholds (rem) — `compact` below the first. */
export const TEASER_BREAKPOINTS = { tile: 22, hero: 56 } as const;

/** Rectangle in viewBox units. */
export type TeaserRect = { x: number; y: number; width: number; height: number };

/** Rectangle in percent of the box (HTML layers). */
export type TeaserBox = { left: number; top: number; width: number; height: number };

/** Title-block cells (Schriftfeld). */
export type TeaserCellKey = 'sheet' | 'title' | 'kind' | 'scale';

export type TeaserCell = { key: TeaserCellKey; rect: TeaserRect; box: TeaserBox };

/** A dimension chain (Maßkette): line between two points, label at its centre. */
export type TeaserDimension = {
  orientation: 'horizontal' | 'vertical';
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** Label centre in percent of the box. */
  label: { left: number; top: number };
  /** Which label the chain carries. */
  labelKey: 'plan' | 'sheet';
};

export type TeaserLayout = {
  format: TeaserFormat;
  viewBox: { width: number; height: number };
  /** CSS aspect-ratio of the box in this format. */
  aspectRatio: string;
  /** Sheet border (Blattrand). */
  frame: TeaserRect;
  /** Image field (Planfeld). */
  plate: TeaserRect;
  plateBox: TeaserBox;
  /** Parts list (Stückliste) column; `null` in `compact`. */
  parts: { rect: TeaserRect; box: TeaserBox; maxRows: number } | null;
  dimensions: TeaserDimension[];
  /** Registration mark (Passkreuz) centre — top-left plate corner. */
  registration: { x: number; y: number; radius: number };
  titleBlock: { rect: TeaserRect; cells: TeaserCell[] };
};

export const TEASER_VIEWBOX: Record<TeaserFormat, { width: number; height: number }> = {
  compact: { width: 1600, height: 900 },
  tile: { width: 1600, height: 900 },
  hero: { width: 1920, height: 800 },
};

const ASPECT: Record<TeaserFormat, string> = {
  compact: '16 / 9',
  tile: '16 / 9',
  hero: '12 / 5',
};

/** Rounds to 2 decimals so the markup stays short and SSR/CSR byte-identical. */
function pct(value: number, total: number): number {
  return Math.round((value / total) * 10000) / 100;
}

/** viewBox rectangle → percent box. */
export function toBox(rect: TeaserRect, viewBox: { width: number; height: number }): TeaserBox {
  return {
    left: pct(rect.x, viewBox.width),
    top: pct(rect.y, viewBox.height),
    width: pct(rect.width, viewBox.width),
    height: pct(rect.height, viewBox.height),
  };
}

/**
 * Stable sheet code from the document id (`P-042`). Without an id (live
 * preview of an unsaved document) the slug is hashed, so the code is still
 * deterministic and identical between SSR and hydration.
 */
export function teaserSheetCode(id: number | null, slug: string): string {
  if (typeof id === 'number' && Number.isFinite(id) && id >= 0) {
    return `P-${String(Math.trunc(id)).padStart(3, '0')}`;
  }
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) % 1000;
  return `P-${String(hash).padStart(3, '0')}`;
}

/** Sheet cell value: sheet code + locale code (`P-042 · DE`). */
export function teaserSheetValue(id: number | null, slug: string, locale: string): string {
  return [teaserSheetCode(id, slug), locale.trim().toUpperCase()].filter(Boolean).join(' · ');
}

/** Stack entries of the parts list: whitespace-collapsed, non-empty, at most `maxRows`. */
export function teaserParts(stack: readonly string[], maxRows: number): string[] {
  return stack
    .map((entry) => entry.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, Math.max(0, maxRows));
}

/** Builds the layout of one format. Same input → byte-identical output. */
export function buildTeaserLayout(format: TeaserFormat): TeaserLayout {
  const viewBox = TEASER_VIEWBOX[format];
  const { width: W, height: H } = viewBox;
  const inset = 24;
  const frame: TeaserRect = { x: inset, y: inset, width: W - inset * 2, height: H - inset * 2 };

  let plate: TeaserRect;
  let titleRect: TeaserRect;
  let parts: TeaserLayout['parts'] = null;
  const cells: TeaserCell[] = [];
  const cell = (key: TeaserCellKey, rect: TeaserRect) =>
    cells.push({ key, rect, box: toBox(rect, viewBox) });

  if (format === 'compact') {
    // Narrow tile: the plate takes the full width, the title block keeps the
    // two cells that carry meaning (sheet, title).
    plate = { x: 72, y: 72, width: W - 144, height: 600 };
    titleRect = { x: inset, y: 700, width: W - inset * 2, height: H - inset - 700 };
    const sheetW = 480;
    cell('sheet', { x: titleRect.x, y: titleRect.y, width: sheetW, height: titleRect.height });
    cell('title', {
      x: titleRect.x + sheetW,
      y: titleRect.y,
      width: titleRect.width - sheetW,
      height: titleRect.height,
    });
  } else if (format === 'tile') {
    plate = { x: 112, y: 112, width: 1024, height: 548 };
    titleRect = { x: inset, y: 716, width: W - inset * 2, height: H - inset - 716 };
    const columnX = plate.x + plate.width + 48;
    const partsRect = { x: columnX, y: plate.y, width: W - inset - 32 - columnX, height: 548 };
    parts = { rect: partsRect, box: toBox(partsRect, viewBox), maxRows: 5 };
    const sheetW = 320;
    const kindW = 288;
    const scaleW = 200;
    const titleW = titleRect.width - sheetW - kindW - scaleW;
    const y = titleRect.y;
    const h = titleRect.height;
    cell('sheet', { x: titleRect.x, y, width: sheetW, height: h });
    cell('title', { x: titleRect.x + sheetW, y, width: titleW, height: h });
    cell('kind', { x: titleRect.x + sheetW + titleW, y, width: kindW, height: h });
    cell('scale', { x: titleRect.x + sheetW + titleW + kindW, y, width: scaleW, height: h });
  } else {
    // Hero: wide plate left, parts list + title block stacked in the column.
    plate = { x: 112, y: 112, width: 1216, height: 584 };
    const columnX = plate.x + plate.width + 48;
    titleRect = { x: columnX, y: 400, width: W - inset - columnX, height: H - inset - 400 };
    const partsRect = { x: columnX, y: plate.y, width: titleRect.width - 32, height: 260 };
    parts = { rect: partsRect, box: toBox(partsRect, viewBox), maxRows: 3 };
    const rowH = titleRect.height / 3;
    // Sheet cell gets 60 % — `P-042 · DE` must fit, the scale value is short.
    const sheetW = Math.round(titleRect.width * 0.6);
    const { x, y, width } = titleRect;
    cell('kind', { x, y, width, height: rowH });
    cell('sheet', { x, y: y + rowH, width: sheetW, height: rowH });
    cell('scale', { x: x + sheetW, y: y + rowH, width: width - sheetW, height: rowH });
    cell('title', { x, y: y + rowH * 2, width, height: rowH });
  }

  const dimensions: TeaserDimension[] = [];
  if (format !== 'compact') {
    const dimTop = plate.y - 52;
    const dimLeft = plate.x - 52;
    dimensions.push(
      {
        orientation: 'horizontal',
        from: { x: plate.x, y: dimTop },
        to: { x: plate.x + plate.width, y: dimTop },
        label: { left: pct(plate.x + plate.width / 2, W), top: pct(dimTop, H) },
        labelKey: 'plan',
      },
      {
        orientation: 'vertical',
        from: { x: dimLeft, y: plate.y },
        to: { x: dimLeft, y: plate.y + plate.height },
        label: { left: pct(dimLeft, W), top: pct(plate.y + plate.height / 2, H) },
        labelKey: 'sheet',
      },
    );
  }

  return {
    format,
    viewBox,
    aspectRatio: ASPECT[format],
    frame,
    plate,
    plateBox: toBox(plate, viewBox),
    parts,
    dimensions,
    registration: { x: plate.x, y: plate.y, radius: 18 },
    titleBlock: { rect: titleRect, cells },
  };
}

/** All three formats, in breakpoint order (the renderer draws each once). */
export function buildTeaserLayouts(): TeaserLayout[] {
  return TEASER_FORMATS.map((format) => buildTeaserLayout(format));
}
