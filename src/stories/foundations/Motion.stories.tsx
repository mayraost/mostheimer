import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { motionEnabled } from '@/hooks/useScrollReveal';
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

  return (
    <div ref={ref} className="flex flex-col gap-6">
      <dl className="grid max-w-xl grid-cols-[12rem_1fr] gap-x-6 gap-y-2 text-base">
        <dt className="font-mono text-muted-foreground">motionEnabled()</dt>
        <dd className="font-mono text-foreground">{state}</dd>
        <dt className="font-mono text-muted-foreground">--motion-draw</dt>
        <dd className="font-mono text-foreground">{draw}</dd>
      </dl>

      <figure className="flex max-w-xl flex-col gap-3 border border-line bg-sheet p-6">
        {/* Platzhalter für die Anfrage-Linie (Gate 2): hier der statische
            Endzustand, so wie ihn auch „Motion aus“ zeigt. Farbe `signal`
            (Tonnenrot): die Anfrage-Linie ist eine der drei erlaubten Stellen. */}
        <svg viewBox="0 0 400 40" className="h-10 w-full" aria-hidden="true">
          <line x1="8" y1="20" x2="392" y2="20" className="stroke-signal" strokeWidth="2" />
          <circle cx="392" cy="20" r="4" className="fill-signal" />
        </svg>
        <figcaption className="text-sm text-muted-foreground">
          Platzhalter: Anfrage-Linie im Endzustand. Gate 2 ersetzt ihn durch die echte
          Zeichen-Animation (einmalig, {draw}); bei Motion aus bleibt genau dieses Bild stehen.
        </figcaption>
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
