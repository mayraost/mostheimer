/**
 * Shared presentation for 404 and error screens: same card, same mono label,
 * same buttons (server component — `global-error.tsx` deliberately does NOT use
 * this, see src/app/global-error.tsx).
 *
 * Styling: Tailwind classes + Plankopf tokens from globals.css only (flat
 * `sheet` card, `line` hairline, no radius/shadow). The `error` tone uses
 * `signal` — always as icon AND the code text, never colour alone.
 */

import { CircleAlert } from 'lucide-react';
import { safeHrefOrNull } from '@/lib/safeHref';

export function StatusScreen({
  code,
  tone = 'error',
  title,
  message,
  primary,
  secondary,
  retry,
}: {
  /** Mono label row, e.g. "HTTP 404 · Not Found" / "HTTP 500 · Error". */
  code: string;
  tone?: 'error' | 'warning';
  title: string;
  message: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** React node for an error boundary's "retry" action (omitted on 404s). */
  retry?: React.ReactNode;
}) {
  const accent = tone === 'warning' ? 'text-slate' : 'text-signal';
  // The href comes from the CMS `not-found` global; an unsafe value must never
  // become a clickable link, so the button degrades to a non-interactive span.
  const primaryHref = safeHrefOrNull(primary.href);
  const secondaryHref = secondary ? safeHrefOrNull(secondary.href) : null;

  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center px-4 text-center">
      <div className="w-full max-w-lg border border-line bg-sheet p-8">
        <p className={`mono-label mb-4 inline-flex items-center gap-2 ${accent}`}>
          {tone === 'warning' ? (
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-slate" />
          ) : (
            <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
          )}
          {code}
        </p>
        <h1 className="mb-3 font-heading text-4xl font-bold tracking-tight text-ink">{title}</h1>
        <p className="mb-8 text-base text-slate">{message}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {primaryHref ? (
            <a
              href={primaryHref}
              className="mono-label inline-flex min-h-11 items-center justify-center border border-ink bg-ink px-6 text-paper transition-colors hover:border-sea hover:bg-sea focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea"
            >
              {primary.label}
            </a>
          ) : (
            <span className="mono-label inline-flex min-h-11 items-center justify-center border border-ink bg-ink px-6 text-paper">
              {primary.label}
            </span>
          )}
          {secondary && secondaryHref ? (
            <a
              href={secondaryHref}
              className="mono-label inline-flex min-h-11 items-center justify-center border border-line-2 bg-sheet px-6 text-ink transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea"
            >
              {secondary.label}
            </a>
          ) : null}
          {retry}
        </div>
      </div>
    </div>
  );
}
