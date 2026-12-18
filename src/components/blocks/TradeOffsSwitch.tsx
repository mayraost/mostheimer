'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import type { TradeOffsCopy } from '@/lib/translationBundles.server';
import {
  TRADE_OFF_LEVELS,
  nextLevelIndex,
  type TradeOffLevel,
  type TradeOffPairView,
} from '@/components/blocks/tradeOffsLogic';

export type TradeOffsSwitchProps = {
  pairs: TradeOffPairView[];
  copy: TradeOffsCopy;
  /** Präfix für block-lokale IDs (Gruppenlabel). */
  idBase: string;
};

/**
 * Ebenen-Schalter „Im Code / Im Team“ plus alle Paare. EIN Schalter für den
 * ganzen Block: er wechselt die Ebene aller Paare gleichzeitig.
 *
 * Muster: WAI-ARIA Radio Group (nicht Tablist) — der Schalter ist eine
 * Einstellung, die viele Stellen gleichzeitig umschaltet, und hat kein
 * eigenes Panel je Option. Roving `tabindex` (ein Tab-Stopp), Pfeile/Home/End
 * bewegen Fokus und Auswahl gemeinsam.
 *
 * Aktiv = `aria-checked` + 2-px-Tinte-Linie unten (Zustand nie nur über
 * Farbe); kein `signal`. Gleiches Schriftgewicht in beiden Zuständen, damit
 * die Breite beim Wechsel nicht springt. Die Linie ist absolut positioniert, ein
 * Wechsel verschiebt nichts.
 *
 * Beide Ebenen eines Paars liegen gestapelt in derselben Grid-Zelle: die Höhe
 * ist die der längeren Ebene, die inaktive ist `visibility: hidden` (nicht im
 * Accessibility-Tree). Kein `inert`: das kann der No-JS-Fallback per CSS nicht
 * zurücknehmen.
 */
export function TradeOffsSwitch({ pairs, copy, idBase }: TradeOffsSwitchProps) {
  const [level, setLevel] = useState<TradeOffLevel>('code');
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const groupLabelId = `${idBase}-level-label`;
  const levelNames: Record<TradeOffLevel, string> = {
    code: copy.levelCode,
    team: copy.levelTeam,
  };

  function select(index: number, focus: boolean) {
    const next = TRADE_OFF_LEVELS[index];
    if (!next) return;
    if (focus) radioRefs.current[index]?.focus();
    setLevel(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextLevelIndex(index, event.key);
    if (next === null) return;
    event.preventDefault();
    select(next, true);
  }

  return (
    <div>
      <div data-to="switch" className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p id={groupLabelId} className="font-mono text-sm text-slate">
          {copy.levelGroupLabel}
        </p>
        <div
          role="radiogroup"
          aria-labelledby={groupLabelId}
          className="inline-flex border border-line-2 bg-sheet"
        >
          {TRADE_OFF_LEVELS.map((key, index) => {
            const active = key === level;
            return (
              <button
                key={key}
                ref={(node) => {
                  radioRefs.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                data-to-option={key}
                onClick={() => select(index, false)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`relative inline-flex min-h-11 items-center px-4 font-heading text-base font-bold not-first:border-l not-first:border-line-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea ${
                  active ? 'text-ink' : 'text-slate'
                }`}
              >
                <span
                  aria-hidden="true"
                  data-to-marker={active ? 'active' : 'idle'}
                  className={`absolute inset-x-0 bottom-0 h-0.5 ${active ? 'bg-ink' : 'bg-transparent'}`}
                />
                {levelNames[key]}
              </button>
            );
          })}
        </div>
      </div>

      <ol className="mt-10 border-t-2 border-ink">
        {pairs.map((pair, index) => {
          return (
            <li key={pair.id} className="border-b border-line py-10">
              <p className="font-mono text-sm text-slate tabular-nums">
                {copy.pairLabel} {index + 1}
              </p>
              <h3 className="mt-3 flex max-w-[52rem] flex-wrap items-center gap-x-4 gap-y-1 font-heading text-2xl leading-tight font-extrabold tracking-[-0.02em] wrap-break-word hyphens-auto text-ink sm:gap-x-6 sm:text-3xl lg:text-4xl">
                <span className="min-w-0">{pair.poleA}</span>
                {/* Maßlinie: misst den Abstand, nicht die Position. Reine Zeichnung.
                    Passt das Paar nicht in eine Zeile, bricht der zweite Pol um,
                    die Linie bleibt in der ersten Zeile (kein Wort-Zerhacken). */}
                <span
                  aria-hidden="true"
                  data-to="measure"
                  className="relative h-4 min-w-10 flex-1 basis-10 self-center"
                >
                  <span className="absolute inset-x-0 top-1/2 h-px bg-line-2" />
                  <span className="absolute inset-y-0 left-0 w-px bg-line-2" />
                  <span className="absolute inset-y-0 right-0 w-px bg-line-2" />
                </span>
                <span className="sr-only"> — </span>
                <span className="min-w-0">{pair.poleB}</span>
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-y-8">
                {TRADE_OFF_LEVELS.map((key) => {
                  const view = pair.levels[key];
                  const active = key === level;
                  if (!view.stance && !view.changeMind) return null;
                  return (
                    <div
                      key={key}
                      data-to-level={key}
                      data-to-state={active ? 'active' : 'idle'}
                      className={`[grid-area:1/1] max-w-[46rem] ${active ? '' : 'invisible'}`}
                    >
                      <p className="font-mono text-sm text-sea">{levelNames[key]}</p>
                      <dl className="mt-3 grid grid-cols-1 gap-y-4">
                        {view.stance && (
                          <div>
                            <dt className="font-mono text-sm text-slate">{copy.stanceLabel}</dt>
                            <dd className="mt-1 text-lg text-ink">{view.stance}</dd>
                          </div>
                        )}
                        {view.changeMind && (
                          <div>
                            <dt className="font-mono text-sm text-slate">{copy.changeMindLabel}</dt>
                            <dd className="mt-1 text-ink">{view.changeMind}</dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
