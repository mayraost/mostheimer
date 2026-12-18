import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { motionEnabled } from '@/hooks/useScrollReveal';
import { useState } from 'react';
import { RequestLine, RequestNode } from '@/components/ui/RequestLine';
import { useRootClassSnapshot } from './useRootClassSnapshot';

/**
 * Motion im Plankopf: genau EINE erlaubte Zeichen-Animation — die
 * Anfrage-Linie (Gate 2), einmalig über `stroke-dashoffset`, Dauer
 * `--motion-draw` (900 ms). Keine weitere dekorative Bewegung.
 *
 * Guardrail: `motionEnabled()` (`src/hooks/useScrollReveal.ts`) ist die einzige
 * Entscheidung. Aus bei `html.no-animations`, `body.no-animations`, fehlendem
 * `html.motion-assets` oder `prefers-reduced-motion: reduce` — dann gilt
 * sofort der statische Endzustand. Die Toolbar „Motion“ schaltet genau diese
 * Klassen.
 */

/**
 * Der CSS-Build minifiziert `900ms` zu `.9s`; für die Anzeige zurück in ms.
 * Unbekannte Formate bleiben unverändert stehen.
 */
function toMilliseconds(value: string): string {
  const match = /^(-?[\d.]+)(ms|s)$/.exec(value);
  if (!match) return value;
  const ms = match[2] === 's' ? parseFloat(match[1]) * 1000 : parseFloat(match[1]);
  return `${Math.round(ms)}ms`;
}

function readGuardrail(container: HTMLDivElement): string {
  const raw = getComputedStyle(container).getPropertyValue('--motion-draw').trim();
  return `${motionEnabled() ? 'an' : 'aus'}|${toMilliseconds(raw)}`;
}

function MotionGuardrail() {
  const [ref, snapshot] = useRootClassSnapshot(readGuardrail);
  const [state, draw] = snapshot ? snapshot.split('|') : ['…', '…'];
  const [replay, setReplay] = useState(0);

  return (
    <div ref={ref} className="flex flex-col gap-6">
      <dl className="grid max-w-xl grid-cols-[12rem_1fr] gap-x-6 gap-y-2 text-base">
        <dt className="font-mono text-muted-foreground">motionEnabled()</dt>
        <dd className="font-mono text-foreground">{state}</dd>
        <dt className="font-mono text-muted-foreground">--motion-draw</dt>
        <dd className="font-mono text-foreground">{draw}</dd>
      </dl>

      <figure className="flex max-w-xl flex-col gap-3 border border-line bg-sheet p-6">
        {/* Die echte Anfrage-Linie (`components/ui/RequestLine.tsx`), wie im
            PlanHero-Index: vier Schichten, ein Knoten je Schicht, der letzte
            gefüllt. Neu abspielen = neu mounten (`key`). */}
        <div key={replay} className="relative h-48 w-24" data-testid="request-line-demo">
          <RequestLine className="left-[11px]" />
          {[0, 1, 2, 3].map((index) => (
            <RequestNode
              key={index}
              filled={index === 3}
              className="absolute left-[6px] -translate-y-1/2"
              style={{ top: `${12.5 + index * 25}%` }}
            />
          ))}
        </div>
        <figcaption className="text-sm text-muted-foreground">
          {state === 'an'
            ? `Motion an: die Linie zeichnet sich einmalig (${draw}). „Neu abspielen“ mountet sie neu.`
            : 'Motion aus: die Linie steht statisch und voll sichtbar, ohne Animation.'}
        </figcaption>
        {state === 'an' && (
          <button
            type="button"
            onClick={() => setReplay((value) => value + 1)}
            className="inline-flex min-h-11 w-fit items-center border border-ink px-4 font-semibold text-ink"
          >
            Neu abspielen
          </button>
        )}
      </figure>
    </div>
  );
}

const meta = {
  title: 'Foundations/Motion',
  component: MotionGuardrail,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Einzige erlaubte Animation: die Anfrage-Linie in `signal` (Gate 2), einmalig über `stroke-dashoffset`, Dauer `--motion-draw` (900 ms). Guardrail `motionEnabled()`: aus bei `no-animations` auf `<html>`/`<body>`, ohne `html.motion-assets` oder bei `prefers-reduced-motion` — dann statischer Endzustand. Toolbar „Motion“ schaltet die Klassen.',
      },
    },
  },
} satisfies Meta<typeof MotionGuardrail>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Guardrail-Zustand der aktuellen Toolbar-Wahl. */
export const Guardrail: Story = {};

/** Motion aus: derselbe statische Endzustand. */
export const MotionAus: Story = { name: 'Motion aus', globals: { motion: 'off' } };
