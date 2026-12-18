import type { CSSProperties } from 'react';

/**
 * Anfrage-Linie (Plankopf): eine senkrechte Linie in `signal`, die eine Anfrage
 * von oben nach unten durch die vier Schichten führt.
 *
 * - Rein dekorativ (`aria-hidden`); die zugängliche Beschreibung trägt der
 *   Schicht-Index (`requestLineLabel`), nicht das SVG.
 * - Füllt die Höhe des positionierten Elternteils (`absolute inset-y-0`). Die
 *   Linie nutzt Prozent-Koordinaten (`y2="100%"`) statt eines skalierten
 *   viewBox: keine Verzerrung, kein Messen per JS.
 * - `pathLength="1"` normiert die Länge, damit die Zeichen-Animation
 *   (`stroke-dasharray: 1`, `stroke-dashoffset: 1 → 0`) ohne JS-Messung
 *   auskommt. Die Animation steht ausschließlich in `globals.css` unter
 *   `html.motion-assets` (Guardrail); ohne sie ist die Linie voll sichtbar.
 * - Animiert wird nur `stroke-dashoffset`: keine Box ändert sich, kein CLS.
 *
 * Server-tauglich (keine Hooks). Neu abspielen = neu mounten (`key`).
 */
export function RequestLine({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="2"
      height="100%"
      className={`pointer-events-none absolute inset-y-0 overflow-visible ${className}`}
    >
      <line
        className="request-line-draw"
        x1="1"
        y1="0"
        x2="1"
        y2="100%"
        pathLength={1}
        stroke="var(--color-signal)"
        strokeWidth="2"
      />
    </svg>
  );
}

/**
 * Knoten der Anfrage-Linie auf Höhe einer Schicht: Kreis mit Papier-Füllung,
 * der letzte (Fundament) gefüllt. Dekorativ.
 */
export function RequestNode({
  filled = false,
  className = '',
  style,
}: {
  filled?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      style={style}
      aria-hidden="true"
      focusable="false"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      className={`pointer-events-none ${className}`}
    >
      <circle
        cx="6"
        cy="6"
        r="5"
        fill={filled ? 'var(--color-signal)' : 'var(--color-paper)'}
        stroke="var(--color-signal)"
        strokeWidth="2"
      />
    </svg>
  );
}
