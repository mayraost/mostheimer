import type { Page } from '@/payload-types';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import type { BeyondWorkCopy } from '@/lib/translationBundles.server';

export type { BeyondWorkCopy } from '@/lib/translationBundles.server';

export type BeyondWorkBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'beyondWork' }
>;

/** Feste Reihenfolge der Schritte: Auslöser → Bedingung → Aktion → Rückfall. */
export const BEYOND_WORK_STEPS = ['trigger', 'condition', 'action', 'fallback'] as const;
export type BeyondWorkStepKey = (typeof BEYOND_WORK_STEPS)[number];

export type BeyondWorkStep = { key: BeyondWorkStepKey; label: string; text: string };

const STEP_LABEL = {
  trigger: 'triggerLabel',
  condition: 'conditionLabel',
  action: 'actionLabel',
  fallback: 'fallbackLabel',
} as const satisfies Record<BeyondWorkStepKey, keyof BeyondWorkCopy>;

/**
 * Die vier Schritte in fester Reihenfolge — oder `null`, wenn einer fehlt.
 * Ein Schema mit Lücke würde einen Ablauf behaupten, der so nicht existiert
 * (z. B. ein halb angelegter Block in der Live-Preview); dann lieber keins.
 */
export function toBeyondWorkFlow(
  flow: BeyondWorkBlockData['flow'] | null | undefined,
  copy: BeyondWorkCopy,
): BeyondWorkStep[] | null {
  const steps = BEYOND_WORK_STEPS.map((key) => ({
    key,
    label: copy[STEP_LABEL[key]],
    text: flow?.[key]?.trim() ?? '',
  }));
  return steps.every((step) => step.text.length > 0) ? steps : null;
}

type PrincipleRow = NonNullable<BeyondWorkBlockData['principles']>[number];

function toPrinciples(rows: PrincipleRow[] | null | undefined) {
  return (rows ?? [])
    .map((row, index) => ({
      id: row.id ?? `principle-${index}`,
      title: row.title?.trim() ?? '',
      text: row.text?.trim() ?? '',
    }))
    .filter((row) => row.title.length > 0)
    .slice(0, 4);
}

/**
 * Passkreuz (Kreis + Fadenkreuz) — der einzige Schmuck des Schemas, genau
 * einmal, an der oberen linken Ecke des ersten Kastens. Dekorativ.
 */
function RegistrationMark() {
  return (
    <svg
      aria-hidden="true"
      data-bw="registration-mark"
      viewBox="0 0 20 20"
      width="20"
      height="20"
      className="pointer-events-none absolute -top-2.5 -left-2.5 text-sea"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <circle cx="10" cy="10" r="5.5" />
      <path d="M10 0v20M0 10h20" />
    </svg>
  );
}

/**
 * Verbindungslinie im Abstand zwischen zwei Kästen (`aria-hidden`, reine
 * Geometrie). `flow`: mobil nach unten, ab `lg` nach rechts, durchgezogen.
 * `fallback`: immer nach unten, gestrichelt — der Rückfall unterscheidet sich
 * über die Linienart, nicht über die Farbe. Länge = Grid-Gap (rem, skaliert
 * mit `large-font`).
 */
function Connector({ kind }: { kind: 'flow' | 'fallback' }) {
  const horizontalOnDesktop = kind === 'flow';
  return (
    <span
      aria-hidden="true"
      data-bw-connector={kind}
      className={[
        'pointer-events-none absolute top-full left-1/2 flex h-12 w-3 -translate-x-1/2 flex-col items-center text-line-2',
        horizontalOnDesktop
          ? 'lg:top-1/2 lg:left-full lg:h-3 lg:w-16 lg:translate-x-0 lg:-translate-y-1/2 lg:flex-row'
          : '',
      ].join(' ')}
    >
      <span
        className={[
          'w-0 flex-1 border-l border-current',
          kind === 'fallback' ? 'border-dashed' : '',
          horizontalOnDesktop ? 'lg:h-0 lg:w-auto lg:border-t lg:border-l-0' : '',
        ].join(' ')}
      />
      <svg
        viewBox="0 0 10 6"
        width="10"
        height="6"
        className={['shrink-0', horizontalOnDesktop ? 'lg:-rotate-90' : ''].join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <path d="M0.5 0.5 5 5.5 9.5 0.5" />
      </svg>
    </span>
  );
}

/**
 * „Jenseits der Arbeit“: ein generisches Smart-Home-Ablaufschema im Planwerk —
 * Kästen mit Haarlinie, Auslöser → Bedingung → Aktion, darunter der
 * gestrichelte Rückfall; danach bis zu vier Prinzipien und eine Schlusszeile.
 *
 * Semantisch eine geordnete Liste (`aria-label` = `flowLabel`), Label + Inhalt
 * je Schritt als HTML-Text (selektierbar, skaliert mit `large-font`). Linien
 * und Passkreuz sind `aria-hidden`. Kein `signal` (kein Aktivzustand), keine
 * Animation, kein Client-JS.
 *
 * Synchroner Prop-Renderer (Server-Dispatcher und `PreviewBlocks`).
 */
export function BeyondWorkBlock({
  block,
  locale,
  copy,
}: {
  block: BeyondWorkBlockData;
  locale: FrontendLocale;
  copy: BeyondWorkCopy;
}) {
  const steps = toBeyondWorkFlow(block.flow, copy);
  const principles = toPrinciples(block.principles);
  if (!steps && principles.length === 0) return null;

  const idBase = `beyond-work-${block.id ?? 'block'}`;
  const intro = block.intro?.trim();
  const closing = block.closing?.trim();

  return (
    <section
      lang={locale}
      aria-labelledby={`${idBase}-heading`}
      data-beyond-work=""
      className="w-full bg-paper text-ink"
    >
      <div className="mx-auto w-full max-w-[80rem] py-16 lg:py-24">
        <div className="max-w-[42rem]">
          <h2
            id={`${idBase}-heading`}
            className="font-heading text-3xl leading-tight font-extrabold tracking-[-0.02em] text-ink lg:text-4xl"
          >
            {block.heading}
          </h2>
          {intro && <p className="mt-4 text-lg text-ink">{intro}</p>}
        </div>

        {steps && (
          <ol
            aria-label={copy.flowLabel}
            data-bw="flow"
            className="mt-12 grid grid-cols-1 gap-y-12 lg:grid-cols-3 lg:gap-x-16"
          >
            {steps.map((step, index) => (
              <li
                key={step.key}
                data-bw-step={step.key}
                className={[
                  'relative min-w-0 border border-line-2 bg-sheet p-5',
                  step.key === 'fallback' ? 'border-dashed lg:col-start-3' : '',
                ].join(' ')}
              >
                {index === 0 && <RegistrationMark />}
                <p className="font-mono text-sm tracking-[0.08em] text-slate uppercase">
                  {step.label}
                </p>
                <p className="mt-2 font-heading text-lg leading-snug font-semibold break-words text-ink">
                  {step.text}
                </p>
                {(step.key === 'trigger' || step.key === 'condition') && <Connector kind="flow" />}
                {step.key === 'action' && <Connector kind="fallback" />}
              </li>
            ))}
          </ol>
        )}

        {principles.length > 0 && (
          <ul
            data-bw="principles"
            className="mt-16 grid grid-cols-1 gap-x-6 md:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none"
          >
            {principles.map((principle) => (
              <li key={principle.id} className="border-t border-line py-4">
                <p className="font-heading text-lg font-semibold text-ink">{principle.title}</p>
                {principle.text && <p className="mt-1 text-slate">{principle.text}</p>}
              </li>
            ))}
          </ul>
        )}

        {closing && (
          <p data-bw="closing" className="mt-12 max-w-[42rem] text-lg text-ink">
            {closing}
          </p>
        )}
      </div>
    </section>
  );
}
