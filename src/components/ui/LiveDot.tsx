import React from 'react';

/**
 * Live system-status dot (spec §3.5).
 *
 * Static since Plankopf (Gate 1): the pulse keyframes are gone, the ring sits
 * exactly under the solid core and is invisible. The ring is a nested span, not
 * an `::after` on the dot itself, so callers keep `className` control of the
 * core.
 *
 * Purely decorative: `aria-hidden`, no text.
 */
export function LiveDot({
  className = '',
  tone = 'primary',
}: {
  className?: string;
  tone?: 'primary' | 'secondary';
}) {
  const color = tone === 'primary' ? 'bg-primary' : 'bg-secondary';
  return (
    <span aria-hidden="true" className={['relative inline-flex h-1.5 w-1.5', className].join(' ')}>
      <span className={`live-dot-ring absolute inset-0 rounded-full ${color}`} />
      <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${color}`} />
    </span>
  );
}
