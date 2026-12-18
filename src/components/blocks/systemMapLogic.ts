import type { Page } from '@/payload-types';
import { LAYER_KEYS, LAYER_ORDER, isLayerKey, type LayerKey } from '@/lib/layers';

/**
 * Reine Logik der Systemkarte (kein `'use client'`): Sortierung, Tastatur,
 * Deep-Link. Liegt bewusst NICHT in der Client-Insel — der Server-Renderer
 * (`SystemMapBlock`) ruft `toLayerViews` auf, und Funktionen aus einem
 * `'use client'`-Modul wären dort nur Client-Referenzen.
 */

export type SystemMapBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'systemMap' }
>;

/** Eine Schicht, so wie die Client-Insel sie braucht (serialisierbar). */
export type SystemMapLayerView = {
  key: LayerKey;
  title: string;
  summary: string;
  evidence: { id: string; text: string }[];
};

/**
 * Datenzeilen → Schicht-Ansichten in der Reihenfolge der Anfrage
 * (`LAYER_ORDER`), nie in Datenreihenfolge. Unbekannte Schlüssel und Dubletten
 * (erste Zeile gewinnt) fallen weg, leere Belege ebenso.
 */
export function toLayerViews(layers: SystemMapBlockData['layers']): SystemMapLayerView[] {
  const seen = new Set<LayerKey>();
  const views: SystemMapLayerView[] = [];
  for (const row of layers ?? []) {
    if (!isLayerKey(row.layer) || seen.has(row.layer)) continue;
    seen.add(row.layer);
    views.push({
      key: row.layer,
      title: row.title,
      summary: row.summary,
      evidence: (row.evidence ?? [])
        .map((item, index) => ({ id: item.id ?? `${row.layer}-${index}`, text: item.text.trim() }))
        .filter((item) => item.text.length > 0),
    });
  }
  return views.sort((a, b) => LAYER_ORDER[a.key] - LAYER_ORDER[b.key]);
}

/**
 * Tastatur der Tablist (WAI-ARIA, automatische Aktivierung): Pfeile
 * rechts/unten vor, links/oben zurück (jeweils mit Umlauf), `Home`/`End` an
 * den Anfang/das Ende. Jede andere Taste → `null` (nicht behandelt, Browser
 * macht weiter wie gewohnt).
 */
export function nextLayerIndex(
  current: number,
  key: string,
  count: number = LAYER_KEYS.length,
): number | null {
  if (count <= 0) return null;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/** ID eines Panels = Deep-Link-Ziel (`#layer-<key>`). */
export function layerPanelId(key: LayerKey): string {
  return `layer-${key}`;
}

/** `#layer-<key>` → Schlüssel; alles andere → `null`. */
export function layerFromHash(hash: string): LayerKey | null {
  const match = /^#layer-([a-z]+)$/.exec(hash);
  const key = match?.[1];
  return isLayerKey(key) ? key : null;
}

/**
 * Nur die ERSTE Systemkarte einer Seite rendert (Muster wie `projectShowcase`):
 * die Panel-IDs `layer-<key>` sind der Deep-Link-Vertrag und dürfen pro Seite
 * nur einmal existieren. Die Dispatcher sehen nur EINEN Block, deshalb prüfen
 * die Layout-Schleifen (öffentliche Seite, Live-Preview, Storybook-Komposition)
 * mit dieser Funktion.
 */
export function isRepeatedSystemMap(
  layout: readonly { blockType?: string | null }[],
  index: number,
): boolean {
  return (
    layout[index]?.blockType === 'systemMap' &&
    layout.findIndex((entry) => entry.blockType === 'systemMap') < index
  );
}
