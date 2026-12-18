'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react';
import type { SystemMapCopy } from '@/lib/translationBundles.server';
import type { LayerKey } from '@/lib/layers';
import {
  layerFromHash,
  layerPanelId,
  nextLayerIndex,
  type SystemMapLayerView,
} from '@/components/blocks/systemMapLogic';
import {
  getLayerHash,
  getServerLayerHash,
  subscribeLayerHash,
  writeLayerHash,
} from '@/components/blocks/layerHashStore';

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
  const hash = useSyncExternalStore(subscribeLayerHash, getLayerHash, getServerLayerHash);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelsRef = useRef<HTMLDivElement | null>(null);
  /** Wechsel kommt von Klick/Tastatur (nicht von einer Navigation). */
  const userSelection = useRef(false);
  const previousKey = useRef<LayerKey | null>(null);

  const keys = layers.map((layer) => layer.key);
  const fromHash = layerFromHash(hash);
  const activeKey = fromHash && keys.includes(fromHash) ? fromHash : keys[0];
  const activeIndex = keys.indexOf(activeKey);
  const hintId = `${idBase}-hint`;

  // Navigation hat die Schicht gewechselt (Deep Link, Zurück/Vor): stand der
  // Fokus im bisherigen Panel oder auf einem Tab, wandert er auf den neuen
  // aktiven Tab — sonst verlöre er sich beim Unsichtbarwerden im <body> bzw.
  // bliebe auf einem nicht gewählten Tab (roving tabindex bricht). Layout-Effect: läuft, bevor der
  // Browser den Fokus des versteckten Panels aufräumt.
  useLayoutEffect(() => {
    const previous = previousKey.current;
    previousKey.current = activeKey;
    if (previous === null || previous === activeKey || userSelection.current) return;
    const focused = document.activeElement;
    const oldPanel = panelsRef.current?.querySelector(`#${layerPanelId(previous)}`);
    const onTab = tabRefs.current.some((tab) => tab !== null && tab === focused);
    if (oldPanel?.contains(focused) || onTab) tabRefs.current[activeIndex]?.focus();
  }, [activeKey, activeIndex]);

  // Navigation hat gewechselt und das Panel liegt außerhalb des Viewports
  // (z. B. Zurück, nachdem Next nach oben gescrollt hat): Panel ins Bild holen.
  // Bei eigener Auswahl nie scrollen.
  useEffect(() => {
    if (userSelection.current) {
      userSelection.current = false;
      return;
    }
    if (!fromHash) return;
    const frame = requestAnimationFrame(() => {
      const panel = document.getElementById(layerPanelId(fromHash));
      const rect = panel?.getBoundingClientRect();
      if (panel && rect && (rect.top < 0 || rect.top > window.innerHeight * 0.8)) {
        panel.scrollIntoView({ block: 'start' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, fromHash]);

  function select(index: number, focus: boolean) {
    const layer = layers[index];
    if (!layer) return;
    if (focus) tabRefs.current[index]?.focus();
    if (layer.key === activeKey) return;
    userSelection.current = true;
    writeLayerHash(layer.key);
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

      <div
        ref={panelsRef}
        data-sm="panels"
        className="grid grid-cols-1 gap-y-10 lg:col-span-7 lg:col-start-6"
      >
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
              // Anker-Ziel `#layer-<key>`: `html` hat global
              // `scroll-padding-top: 6rem` (96 px), das sich zu
              // `scroll-margin-top` ADDIERT. Ein zusätzliches `scroll-mt-24`
              // legte das Ziel auf 192 px. Wie die Referenzen im Werdegang nur
              // ab `lg` 16 px drauf (88-px-Header → 24 px Luft).
              className={`[grid-area:1/1] lg:scroll-mt-4 border-t-2 border-ink pt-4 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea ${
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
