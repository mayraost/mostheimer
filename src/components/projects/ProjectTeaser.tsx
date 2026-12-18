import React, { useId } from 'react';
import Image from 'next/image';
import type { ProjectImage } from './pickImage';
import type { TeaserBox, TeaserCellKey, TeaserFormat, TeaserLayout } from './teaserLayout';
import { buildTeaserLayouts, teaserParts, teaserSheetValue } from './teaserLayout';

/**
 * Labels of the teaser drawing (`blocks.projectTeaser.*`). The kind name is
 * NOT part of this bundle — it comes from `blocks.projectShowcase.kind*`, the
 * same label the tile and the detail eyebrow show.
 */
export type ProjectTeaserCopy = {
  sheetLabel: string;
  titleLabel: string;
  kindLabel: string;
  stackLabel: string;
  scaleLabel: string;
  scaleValue: string;
  planLabel: string;
  noImageLabel: string;
};

/**
 * `sizes` hints of the plate image per place of use. They only steer which
 * optimizer width the browser fetches (plate ≈ 64 % of a wide teaser, ≈ 91 %
 * of a compact one) — the LAYOUT never depends on them, it is container-driven.
 */
export const TEASER_IMAGE_SIZES = {
  tile: '(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw',
  featuredTile: '(min-width: 1024px) 43vw, 90vw',
  hero: '(min-width: 1280px) 820px, 90vw',
} as const;

/**
 * Container-query visibility per format — LITERAL class names (Tailwind scans
 * them as text). Thresholds = `TEASER_BREAKPOINTS` (22rem / 56rem), the test
 * pins both together.
 */
const FORMAT_VISIBILITY: Record<TeaserFormat, string> = {
  compact: 'block @[22rem]/project-teaser:hidden',
  tile: 'hidden @[22rem]/project-teaser:block @[56rem]/project-teaser:hidden',
  hero: 'hidden @[56rem]/project-teaser:block',
};

/**
 * Typography scales with the CONTAINER (`cqi` = 1 % of the teaser's inline
 * size), clamped to a readable minimum and a calm maximum.
 */
const LABEL_TEXT = 'font-mono text-[clamp(0.5625rem,1.6cqi,0.8125rem)] leading-tight tracking-wide';
const VALUE_TEXT = 'font-mono text-[clamp(0.625rem,2.2cqi,1.125rem)] leading-tight font-semibold';

function boxStyle(box: TeaserBox): React.CSSProperties {
  return {
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
  };
}

/** Plate position as CSS variables — the ONE image layer reads the active set. */
function plateVars(layouts: TeaserLayout[]): React.CSSProperties {
  const vars: Record<string, string> = {};
  for (const layout of layouts) {
    const { left, top, width, height } = layout.plateBox;
    vars[`--teaser-${layout.format}-l`] = `${left}%`;
    vars[`--teaser-${layout.format}-t`] = `${top}%`;
    vars[`--teaser-${layout.format}-w`] = `${width}%`;
    vars[`--teaser-${layout.format}-h`] = `${height}%`;
  }
  return vars as React.CSSProperties;
}

/**
 * Project teaser: a drawing sheet ("Planblatt") built in the browser from the
 * project's data instead of a pre-rendered cover file.
 *
 * - CONTAINER QUERIES, not viewport queries: the outer element is the named
 *   container `project-teaser` (`container-type: inline-size`). All three
 *   formats (`compact`/`tile`/`hero`, see `teaserLayout.ts`) are in the SSR
 *   markup; `@container` rules show the one that fits the teaser's own width.
 *   The same component therefore fits a listing tile, the featured tile and
 *   the detail hero without a "where am I" prop.
 * - Zero CLS: the inner box has a CSS `aspect-ratio` (16:9, 12:5 from 56rem
 *   container width) — its height depends only on its width, never on content,
 *   fonts, theme, locale or `large-font`. Every label is absolutely positioned
 *   inside it and clipped.
 * - Theme: every colour is a palette utility (`fill-ink`, `text-slate`,
 *   `stroke-line` …) → `var(--color-*)`. Tag/Nachtausgabe switch via the
 *   `<html>` class, no JS.
 * - Locale: every word is copy; the locale code sits in the sheet cell.
 * - Base image: the project's upload is set into the plate as a crop through
 *   `next/image` (optimizer, focal point → `object-position`). Without an
 *   upload the same sheet sets the title typographically into a hatched plate.
 *
 * Works as a server component and inside the live-preview client islands: no
 * hooks except `useId`, no browser APIs, no animation.
 *
 * A11y: every drawing/label layer is `aria-hidden` — the words in it repeat
 * real text next to the teaser (tile `h3` link / detail `h1`, kind, stack).
 * Only the image keeps its media `alt`.
 */
export function ProjectTeaser({
  id,
  slug,
  title,
  kindLabel,
  stack,
  image,
  locale,
  copy,
  sizes = TEASER_IMAGE_SIZES.tile,
  priority = false,
  className,
}: {
  id: number | null;
  slug: string;
  title: string;
  /** Locale-resolved kind name (`Werkzeug` / `Tool`). */
  kindLabel: string;
  stack: readonly string[];
  image: ProjectImage | null;
  locale: string;
  copy: ProjectTeaserCopy;
  /** Image-loading hint only (`TEASER_IMAGE_SIZES`); no layout effect. */
  sizes?: string;
  /** Only for the detail hero (LCP candidate). */
  priority?: boolean;
  className?: string;
}) {
  const hatchId = `teaser-hatch-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const layouts = buildTeaserLayouts();
  const variant = image ? 'image' : 'type';
  const values: Record<TeaserCellKey, { label: string; value: string }> = {
    sheet: { label: copy.sheetLabel, value: teaserSheetValue(id, slug, locale) },
    title: { label: copy.titleLabel, value: title },
    kind: { label: copy.kindLabel, value: kindLabel },
    scale: { label: copy.scaleLabel, value: copy.scaleValue },
  };

  return (
    <div
      className={['@container/project-teaser w-full', className ?? ''].join(' ')}
      data-project-teaser=""
      data-teaser-variant={variant}
    >
      <div
        className="relative w-full overflow-hidden bg-sheet aspect-video @[56rem]/project-teaser:aspect-[12/5]"
        style={plateVars(layouts)}
      >
        {/* 1 — line drawing under the plate, one per format. */}
        {layouts.map((layout) => (
          <svg
            key={layout.format}
            viewBox={`0 0 ${layout.viewBox.width} ${layout.viewBox.height}`}
            preserveAspectRatio="none"
            className={`absolute inset-0 h-full w-full ${FORMAT_VISIBILITY[layout.format]}`}
            data-teaser-format={layout.format}
            aria-hidden="true"
            focusable="false"
          >
            <SheetLines layout={layout} hatchId={`${hatchId}-${layout.format}`} hatched={!image} />
          </svg>
        ))}

        {/* 2 — the ONE base image, positioned by the active format's plate. */}
        {image && (
          <div
            className={[
              'absolute overflow-hidden',
              'top-[var(--teaser-compact-t)] left-[var(--teaser-compact-l)] h-[var(--teaser-compact-h)] w-[var(--teaser-compact-w)]',
              '@[22rem]/project-teaser:top-[var(--teaser-tile-t)] @[22rem]/project-teaser:left-[var(--teaser-tile-l)] @[22rem]/project-teaser:h-[var(--teaser-tile-h)] @[22rem]/project-teaser:w-[var(--teaser-tile-w)]',
              '@[56rem]/project-teaser:top-[var(--teaser-hero-t)] @[56rem]/project-teaser:left-[var(--teaser-hero-l)] @[56rem]/project-teaser:h-[var(--teaser-hero-h)] @[56rem]/project-teaser:w-[var(--teaser-hero-w)]',
            ].join(' ')}
          >
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes={sizes}
              priority={priority}
              {...(priority ? {} : { loading: 'lazy' as const })}
              className="object-cover dark:brightness-90"
              style={{ objectPosition: image.position }}
            />
          </div>
        )}

        {/* 3 — plate frame, registration mark and labels above the plate. */}
        {layouts.map((layout) => (
          <div
            key={layout.format}
            className={`absolute inset-0 ${FORMAT_VISIBILITY[layout.format]}`}
            aria-hidden="true"
          >
            <svg
              viewBox={`0 0 ${layout.viewBox.width} ${layout.viewBox.height}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              focusable="false"
            >
              <rect
                x={layout.plate.x}
                y={layout.plate.y}
                width={layout.plate.width}
                height={layout.plate.height}
                className="fill-none stroke-ink"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
              <Registration {...layout.registration} />
            </svg>
            <Labels
              layout={layout}
              values={values}
              copy={copy}
              title={title}
              stack={stack}
              hasImage={Boolean(image)}
              sheetCode={values.sheet.value.split(' · ')[0]}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Frame, centre lines, plate tone/hatching, dimension chains, title block, parts rules. */
function SheetLines({
  layout,
  hatchId,
  hatched,
}: {
  layout: TeaserLayout;
  hatchId: string;
  hatched: boolean;
}) {
  const { frame, plate } = layout;
  return (
    <>
      <defs>
        <pattern
          id={hatchId}
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="28" className="stroke-line" strokeWidth="2" />
        </pattern>
      </defs>
      <rect
        x={frame.x}
        y={frame.y}
        width={frame.width}
        height={frame.height}
        className="fill-none stroke-line-2"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      <rect
        x={frame.x + 12}
        y={frame.y + 12}
        width={frame.width - 24}
        height={frame.height - 24}
        className="fill-none stroke-line"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      {/* Centre lines of the plate (dash-dot). */}
      <line
        x1={plate.x - 32}
        y1={plate.y + plate.height / 2}
        x2={plate.x + plate.width + 32}
        y2={plate.y + plate.height / 2}
        className="stroke-line-2"
        strokeWidth="1"
        strokeDasharray="12 4 2 4"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1={plate.x + plate.width / 2}
        y1={plate.y - 20}
        x2={plate.x + plate.width / 2}
        y2={plate.y + plate.height + 20}
        className="stroke-line-2"
        strokeWidth="1"
        strokeDasharray="12 4 2 4"
        vectorEffect="non-scaling-stroke"
      />
      {/* Plate: sea-wash is the reserved tone while a crop loads. */}
      <rect
        x={plate.x}
        y={plate.y}
        width={plate.width}
        height={plate.height}
        className="fill-sea-wash"
      />
      {hatched && (
        <rect
          x={plate.x}
          y={plate.y}
          width={plate.width}
          height={plate.height}
          fill={`url(#${hatchId})`}
        />
      )}
      {layout.dimensions.map((dimension, index) => {
        const horizontal = dimension.orientation === 'horizontal';
        const { from, to } = dimension;
        const ext = (x: number, y: number) =>
          horizontal ? (
            <line x1={x} y1={y - 16} x2={x} y2={y + 44} vectorEffect="non-scaling-stroke" />
          ) : (
            <line x1={x - 16} y1={y} x2={x + 44} y2={y} vectorEffect="non-scaling-stroke" />
          );
        const tick = (x: number, y: number) => (
          <line
            x1={x - 10}
            y1={y + 10}
            x2={x + 10}
            y2={y - 10}
            className="stroke-ink"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        );
        return (
          <g key={index} className="stroke-slate" strokeWidth="1">
            <g className="stroke-line-2">
              {ext(from.x, from.y)}
              {ext(to.x, to.y)}
            </g>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} vectorEffect="non-scaling-stroke" />
            {tick(from.x, from.y)}
            {tick(to.x, to.y)}
          </g>
        );
      })}
      {/* Title block (Schriftfeld). */}
      <rect
        x={layout.titleBlock.rect.x}
        y={layout.titleBlock.rect.y}
        width={layout.titleBlock.rect.width}
        height={layout.titleBlock.rect.height}
        className="fill-sheet stroke-ink"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {layout.titleBlock.cells.map((cell) => (
        <rect
          key={cell.key}
          x={cell.rect.x}
          y={cell.rect.y}
          width={cell.rect.width}
          height={cell.rect.height}
          className="fill-none stroke-ink"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </>
  );
}

/** HTML labels of one format: container-sized type, clipped, never in the flow. */
function Labels({
  layout,
  values,
  copy,
  title,
  stack,
  hasImage,
  sheetCode,
}: {
  layout: TeaserLayout;
  values: Record<TeaserCellKey, { label: string; value: string }>;
  copy: ProjectTeaserCopy;
  title: string;
  stack: readonly string[];
  hasImage: boolean;
  sheetCode: string;
}) {
  const parts = layout.parts ? teaserParts(stack, layout.parts.maxRows) : [];
  const plate = layout.plateBox;
  return (
    <>
      {/* Typographic plate (no base image): the title, max. three lines. */}
      {!hasImage && (
        <div className="absolute flex items-center justify-start px-[4cqi]" style={boxStyle(plate)}>
          <p className="line-clamp-3 max-w-full border border-line-2 bg-sheet px-[2.2cqi] py-[1.4cqi] font-heading text-[clamp(1rem,5cqi,3.25rem)] leading-[1.08] font-bold tracking-[-0.02em] break-words text-ink">
            {title}
          </p>
        </div>
      )}

      {/* Plate caption, lower left edge of the plate. With an image and a
          dimension chain the chain already carries the plan label — no repeat. */}
      {(!hasImage || layout.dimensions.length === 0) && (
        <span
          className={`absolute bg-sheet px-[0.8cqi] whitespace-nowrap text-slate ${LABEL_TEXT}`}
          style={{
            left: `calc(${plate.left}% + 1cqi)`,
            top: `calc(${plate.top + plate.height}% - 1cqi)`,
            transform: 'translateY(-100%)',
          }}
        >
          {hasImage ? copy.planLabel : copy.noImageLabel}
        </span>
      )}

      {layout.dimensions.map((dimension) => (
        <span
          key={dimension.labelKey}
          className={[
            'absolute -translate-x-1/2 -translate-y-1/2 bg-sheet px-[0.6cqi] whitespace-nowrap text-slate',
            dimension.orientation === 'vertical' ? '-rotate-90' : '',
            LABEL_TEXT,
          ].join(' ')}
          style={{ left: `${dimension.label.left}%`, top: `${dimension.label.top}%` }}
        >
          {dimension.labelKey === 'plan' ? copy.planLabel : sheetCode}
        </span>
      ))}

      {/* Parts list (Stückliste): the stack with a running index. */}
      {layout.parts && parts.length > 0 && (
        <div className="absolute flex flex-col overflow-hidden" style={boxStyle(layout.parts.box)}>
          <span className={`truncate border-b border-ink pb-[0.5cqi] text-slate ${LABEL_TEXT}`}>
            {copy.stackLabel}
          </span>
          {parts.map((entry, index) => (
            <span
              key={`${index}-${entry}`}
              className={`flex gap-[1cqi] border-b border-line py-[0.6cqi] ${VALUE_TEXT} font-normal`}
            >
              <span className="text-sea">{String(index + 1).padStart(2, '0')}</span>
              <span className="min-w-0 truncate text-ink">{entry}</span>
            </span>
          ))}
        </div>
      )}

      {/* Title block cells. */}
      {layout.titleBlock.cells.map((cell) => (
        <div
          key={cell.key}
          className="absolute flex flex-col justify-between overflow-hidden px-[1.4cqi] py-[0.9cqi]"
          style={boxStyle(cell.box)}
        >
          <span className={`truncate text-slate ${LABEL_TEXT}`}>{values[cell.key].label}</span>
          <span className={`truncate text-ink ${VALUE_TEXT}`}>{values[cell.key].value}</span>
        </div>
      ))}
    </>
  );
}

/** Registration mark (Passkreuz) — the one sea accent of the sheet. */
function Registration({ x, y, radius }: { x: number; y: number; radius: number }) {
  return (
    <g className="stroke-sea" strokeWidth="2" fill="none">
      <circle cx={x} cy={y} r={radius} vectorEffect="non-scaling-stroke" />
      <line
        x1={x - radius * 1.8}
        y1={y}
        x2={x + radius * 1.8}
        y2={y}
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1={x}
        y1={y - radius * 1.8}
        x2={x}
        y2={y + radius * 1.8}
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}
