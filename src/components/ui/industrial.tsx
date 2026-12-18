import React from 'react';

/**
 * Shared card/label vocabulary on the Plankopf palette (Tag/Nachtausgabe):
 * flat `sheet` surfaces, 1px `line` hairlines, `sea` accent, mono labels, no
 * radii/shadows/gradients. Purely presentational — no state, server-renderable.
 */

/** Card tile: flat `sheet` surface with a hairline border (no radius). */
export function BentoTile({
  children,
  className = '',
  as: Tag = 'div',
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'section' | 'li' | 'figure' | 'header';
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={[
        'relative flex flex-col overflow-hidden border border-line bg-sheet',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Status marker: small filled square next to labels (decorative). */
export function StatusDot({
  tone = 'primary',
  className = '',
}: {
  tone?: 'primary' | 'secondary' | 'warning' | 'error' | 'muted';
  className?: string;
}) {
  const toneClass = {
    primary: 'bg-sea',
    secondary: 'bg-slate',
    warning: 'bg-slate',
    error: 'bg-signal',
    muted: 'bg-line-2',
  }[tone];
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-1.5 w-1.5 shrink-0 ${toneClass} ${className}`}
    />
  );
}

/**
 * Chip/badge variants (eckig, mono):
 * - `fill` = flat `ink` surface with `paper` text (strongest emphasis)
 * - `outline` = `line-2` border, full-contrast `ink` text
 * - `accent` = `sea` border + `sea` text (secondary emphasis)
 * - `solid` = `sea-wash` tint with `sea` text
 */
export function Chip({
  children,
  variant = 'outline',
  className = '',
  interactive = false,
}: {
  children: React.ReactNode;
  variant?: 'fill' | 'outline' | 'accent' | 'solid';
  className?: string;
  /**
   * Tech-badge hover: the border sharpens to `ink`. Opt-in — only badges that
   * represent a real technology/stack item get it, so generic counters in a
   * section header do not look clickable.
   */
  interactive?: boolean;
}) {
  const variants: Record<NonNullable<Parameters<typeof Chip>[0]['variant']>, string> = {
    fill: 'border border-ink bg-ink text-paper',
    outline: 'border border-line-2 bg-transparent text-ink',
    accent: 'border border-sea bg-transparent text-sea',
    solid: 'border border-sea-wash bg-sea-wash text-sea',
  };
  const hover =
    interactive && variant !== 'fill' && variant !== 'accent'
      ? 'transition-colors duration-150 ease-out-quart hover:border-ink'
      : '';
  return (
    <span
      className={[
        'mono-label inline-flex items-center gap-1.5 px-2 py-1',
        variants[variant],
        hover,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}

/** Section rule: hairline with a short, flat `sea` lead segment. */
export function RuleAccent({ className = '' }: { className?: string }) {
  return (
    <div className={`relative h-px w-full bg-line ${className}`}>
      <span className="absolute -top-px left-0 h-0.5 w-14 bg-sea" />
    </div>
  );
}

/** Section eyebrow: `sea` marker plus mono label. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mono-label flex items-center gap-2 text-sea">
      <StatusDot />
      {children}
    </p>
  );
}

/** Corner crosshair ticks (optional industrial detail on cards). */
export function CornerTicks({ className = 'text-line-2' }: { className?: string }) {
  // `border-current`: the caller tints the whole set via a text-* class; the
  // default keeps the neutral hairline the other cards expect.
  const tick = 'absolute h-2 w-2 border-current';
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <span className={`${tick} left-0 top-0 border-l border-t`} />
      <span className={`${tick} right-0 top-0 border-r border-t`} />
      <span className={`${tick} bottom-0 left-0 border-b border-l`} />
      <span className={`${tick} bottom-0 right-0 border-b border-r`} />
    </span>
  );
}

/**
 * Button classes (eckig, ≥ 44px): primary = flat `ink` surface with `paper`
 * text, secondary = `sea` surface with `paper` text, outline = `line-2` border
 * on transparent, subtle = `sheet` surface with `sea` text. Focus ring comes
 * from the global `:focus-visible` rule (2px `sea`, 3px outside).
 */
export function buttonClass(
  variant: 'primary' | 'secondary' | 'outline' | 'subtle' = 'primary',
  extra = '',
): string {
  const base =
    'mono-label inline-flex min-h-11 items-center justify-center gap-2 px-5 transition-colors';
  const variants = {
    primary: 'border border-ink bg-ink text-paper hover:border-sea hover:bg-sea',
    secondary: 'border border-sea bg-sea text-paper hover:border-ink hover:bg-ink',
    outline: 'border border-line-2 bg-transparent text-ink hover:border-ink',
    subtle: 'border border-line-2 bg-sheet text-sea hover:border-ink',
  } as const;
  return [base, variants[variant], extra].filter(Boolean).join(' ');
}

/**
 * Card header row: mono eyebrow plus optional meta text.
 *
 * `label` is optional on purpose: a card that has nothing meaningful to say in
 * its eyebrow (legal section, plain content card) renders no row at all instead
 * of falling back to a template placeholder. `meta` is purely additive and
 * never defaults to a product word — callers pass real context (period, count,
 * index).
 *
 * The rendered text is uppercased here, so CMS labels keep their normal casing
 * (`Anbieterkennzeichnung`, `Engineering Leadership 01`) in the admin while the
 * UI still reads as a mono eyebrow — no editor has to type in caps.
 */
export function CardHeader({
  label,
  meta,
  tone = 'primary',
}: {
  label?: React.ReactNode;
  meta?: React.ReactNode;
  tone?: 'primary' | 'secondary' | 'muted';
}) {
  if (!label && !meta) return null;

  const toneClass = {
    primary: 'text-sea',
    secondary: 'text-slate',
    muted: 'text-slate',
  }[tone];
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      {label ? (
        <span className={`mono-label flex items-center gap-2 uppercase ${toneClass}`}>
          {tone !== 'muted' && <StatusDot tone={tone === 'primary' ? 'primary' : 'secondary'} />}
          {label}
        </span>
      ) : (
        <span />
      )}
      {meta && <span className="mono-label text-slate">{meta}</span>}
    </div>
  );
}

/** Paragraphs from a `\n\n`-separated CMS textarea. */
export function splitParagraphs(text?: string | null): string[] {
  if (!text) return [];
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}
