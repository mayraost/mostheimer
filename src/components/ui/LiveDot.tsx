import React from 'react';

/**
 * Live system-status dot (spec §3.5).
 *
 * Static since Plankopf (Gate 1): the pulse (and its ring) is gone, only the
 * solid core remains — a flat square marker (no radius) in `sea`/`slate`.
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
  const color = tone === 'primary' ? 'bg-sea' : 'bg-slate';
  return (
    <span aria-hidden="true" className={['relative inline-flex h-1.5 w-1.5', className].join(' ')}>
      <span className={`relative inline-flex h-1.5 w-1.5 ${color}`} />
    </span>
  );
}
