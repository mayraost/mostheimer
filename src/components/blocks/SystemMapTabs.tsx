'use client';

import { useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import type { SystemMapCopy } from '@/lib/translationBundles.server';
import type { LayerKey } from '@/lib/layers';
import {
  layerFromHash,
  layerPanelId,
  nextLayerIndex,
  type SystemMapLayerView,
} from '@/components/blocks/systemMapLogic';

/* ── Hash als externer Store ──────────────────────────────────────────────
 * Der Server kennt den Hash nicht (Snapshot ''), also ist die SSR-Schicht die
 * erste. Nach der Hydration liefert der Client-Snapshot den echten Hash und
 * React rendert einmal nach — ohne Hydration-Mismatch und ohne setState im
 * Effect. Weil alle Panels in EINER Grid-Zelle liegen, ist das reiner
 * Sichtbarkeitswechsel: kein Layout-Sprung.
 */
function subscribeHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
const getHash = (): string => window.location.hash;
const getServerHash = (): string => '';

/** Manuelle Wahl (Klick/Tastatur) und der Hash, der dabei galt. */
type ManualChoice = { key: LayerKey; hash: string };

export type SystemMapTabsProps = {
  layers: SystemMapLayerView[];
  copy: Pick<SystemMapCopy, 'layerNames' | 'layerLabel' | 'evidenceLabel' | 'keyboardHint'>;
  /** ID der Block-Überschrift (Name der Tablist). */
  labelledBy: string;
  /** Präfix für block-lokale IDs (Hinweis, Belege-Label). */
  idBase: string;
};

/**
 * Tablist der Systemkarte (WAI-ARIA „Tabs with automatic activation“):
 * roving `tabindex`, Pfeile/Home/End, Aktivierung folgt dem Fokus.
 *
 * Aktive Schicht: `aria-selected` + 2-px-Linie in `signal` (inaktiv 1 px
 * `line-2`) — Zustand nie nur über Farbe. Die Linie ist absolut positioniert,
 * ein Wechsel verschiebt keinen Text.
 *
 * Alle Panels liegen gestapelt in derselben Grid-Zelle (`grid-area: 1/1`):
 * die Höhe ist die des höchsten Panels, inaktive sind `visibility: hidden`
 * (nicht fokussierbar, nicht im Accessibility-Tree). Kein `inert`: das kann
 * der No-JS-Fallback per CSS nicht zurücknehmen.
 */
export function SystemMapTabs({ layers, copy, labelledBy, idBase }: SystemMapTabsProps) {
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  const [manual, setManual] = useState<ManualChoice | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const keys = layers.map((layer) => layer.key);
  const fromHash = layerFromHash(hash);
  // Eine Hash-Änderung NACH der manuellen Wahl gewinnt (Deep-Link-Klick).
  const wanted = manual && manual.hash === hash ? manual.key : (fromHash ?? manual?.key ?? keys[0]);
  const activeKey = wanted && keys.includes(wanted) ? wanted : keys[0];
  const hintId = `${idBase}-hint`;

  function select(index: number, focus: boolean) {
    const layer = layers[index];
    if (!layer) return;
    setManual({ key: layer.key, hash });
    if (focus) tabRefs.current[index]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextLayerIndex(index, event.key, layers.length);
    if (next === null) return;
    event.preventDefault();
    select(next, true);
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-12">
      <div data-sm="tabs" className="lg:col-span-4">
        <div
          role="tablist"
          aria-labelledby={labelledBy}
          aria-describedby={hintId}
          aria-orientation="vertical"
          className="border-t-2 border-b-2 border-ink"
        >
          {layers.map((layer, index) => {
            const active = layer.key === activeKey;
            return (
              <button
                key={layer.key}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`${layerPanelId(layer.key)}-tab`}
                aria-selected={active}
                aria-controls={layerPanelId(layer.key)}
                tabIndex={active ? 0 : -1}
                onClick={() => select(index, false)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`relative flex min-h-12 w-full items-center border-b border-line py-2 pr-3 pl-5 text-left font-heading text-lg font-semibold last:border-b-0 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea ${
                  active ? 'text-ink' : 'text-slate'
                }`}
              >
                <span
                  aria-hidden="true"
                  data-sm-marker={active ? 'active' : 'idle'}
                  className={`absolute inset-y-0 left-0 ${active ? 'w-0.5 bg-signal' : 'w-px bg-line-2'}`}
                />
                {copy.layerNames[layer.key]}
              </button>
            );
          })}
        </div>
        <p id={hintId} data-sm="hint" className="mt-3 text-sm text-slate">
          {copy.keyboardHint}
        </p>
      </div>

      <div data-sm="panels" className="grid grid-cols-1 gap-y-10 lg:col-span-7 lg:col-start-6">
        {layers.map((layer, index) => {
          const active = layer.key === activeKey;
          const evidenceId = `${idBase}-${layer.key}-evidence`;
          return (
            <div
              key={layer.key}
              role="tabpanel"
              id={layerPanelId(layer.key)}
              aria-labelledby={`${layerPanelId(layer.key)}-tab`}
              tabIndex={active ? 0 : -1}
              data-sm-panel={active ? 'active' : 'idle'}
              className={`[grid-area:1/1] scroll-mt-24 border-t-2 border-ink pt-4 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea ${
                active ? '' : 'invisible'
              }`}
            >
              <p className="font-mono text-sm text-slate">
                {copy.layerLabel} {index + 1} · {copy.layerNames[layer.key]}
              </p>
              <h3 className="mt-2 font-heading text-2xl leading-snug font-bold tracking-[-0.01em] text-ink lg:text-3xl">
                {layer.title}
              </h3>
              <p className="mt-4 max-w-[42rem] text-ink">{layer.summary}</p>
              {layer.evidence.length > 0 && (
                <div className="mt-6 border border-line bg-sheet px-4 py-3">
                  <p id={evidenceId} className="font-heading text-base font-semibold text-ink">
                    {copy.evidenceLabel}
                  </p>
                  <ul aria-labelledby={evidenceId} className="mt-2">
                    {layer.evidence.map((item) => (
                      <li
                        key={item.id}
                        className="border-t border-line py-2 text-ink first:border-t-0"
                      >
                        {item.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
