import type { Page } from '@/payload-types';
import { LAYER_ORDER, isLayerKey, type LayerKey } from '@/lib/layers';

/**
 * Reine Logik der Timeline-Referenzen (kein `'use client'`, keine Imports aus
 * `next/*`): Aufbereitung der Referenz-Zeilen und die Entscheidung, welcher
 * Block den Seitenanker `#references` trägt. Der Renderer (`TimelineBlock`)
 * und die Layout-Schleifen (öffentliche Seite, Live-Preview,
 * Storybook-Komposition) nutzen DIESELBEN Funktionen — sonst könnte die
 * Schleife einem Block die ID geben, der gar keinen Referenz-Abschnitt rendert.
 */

export type TimelineBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'timeline' }
>;

/** ID des Referenz-Abschnitts = Ziel des 301 von `/case-studies`. */
export const REFERENCES_ANCHOR_ID = 'references';

/** Eine Referenz, so wie der Renderer sie braucht. Leere Teile sind `null`/`[]`. */
export type ReferenceView = {
  id: string;
  name: string;
  period: string;
  description: string | null;
  layers: LayerKey[];
};

/**
 * Datenzeilen → Referenz-Ansichten. Zeilen ohne Namen fallen weg (nie ein
 * leerer Einzeiler). Beschreibung leer → `null` (kein leeres Element);
 * Schichten: nur bekannte Schlüssel, ohne Dubletten, in Anfrage-Reihenfolge
 * (`LAYER_ORDER`), nie in Datenreihenfolge.
 */
export function toReferenceViews(references: TimelineBlockData['references']): ReferenceView[] {
  return (references ?? [])
    .map((row, index) => {
      const description = row.description?.trim();
      const layers = Array.from(new Set((row.layers ?? []).filter(isLayerKey))).sort(
        (a, b) => LAYER_ORDER[a] - LAYER_ORDER[b],
      );
      return {
        id: row.id ?? `reference-${index}`,
        name: row.name?.trim() ?? '',
        period: row.period?.trim() ?? '',
        description: description ? description : null,
        layers,
      };
    })
    .filter((reference) => reference.name.length > 0);
}

/** Rendert dieser Block einen Referenz-Abschnitt? */
export function hasReferences(block: { blockType?: string | null }): boolean {
  return (
    block.blockType === 'timeline' &&
    toReferenceViews((block as TimelineBlockData).references).length > 0
  );
}

/**
 * Index des Blocks, der `id="references"` trägt: der ERSTE Timeline-Block mit
 * mindestens einer renderbaren Referenz; `-1`, wenn es keinen gibt. Die ID
 * darf pro Seite nur einmal existieren (axe `duplicate-id`); die Dispatcher
 * sehen nur EINEN Block, deshalb entscheidet die Layout-Schleife.
 */
export function referencesAnchorIndex(layout: readonly { blockType?: string | null }[]): number {
  return layout.findIndex(hasReferences);
}

/** Ziel eines Schicht-Markers: die Schicht in der Systemkarte. */
export function layerMarkerHref(locale: string, layer: LayerKey): string {
  return `/${locale}/architecture#layer-${layer}`;
}
