/**
 * The four layers of the system, shared by every block that talks about them
 * (plan hero, system map, timeline markers, …).
 *
 * CLIENT-SAFE MODULE: types and constants only — no imports from `next/*`,
 * `payload` or any `'use cache'` file. Phase 2 (the `decisions` collection)
 * imports the SAME constant, so a layer can never exist in one place and be
 * missing in another.
 *
 * Public-facing layer names are CMS copy (`layers.<key>.name`, see
 * `COPY_KEYS`). The labels in {@link LAYER_SELECT_OPTIONS} are admin-panel
 * captions for editors and are deliberately not public copy.
 */
export const LAYER_KEYS = ['edge', 'app', 'core', 'data'] as const;

export type LayerKey = (typeof LAYER_KEYS)[number];

/** Public layer names, resolved from `layers.<key>.name` copy. */
export type LayerNames = Record<LayerKey, string>;

export function isLayerKey(value: unknown): value is LayerKey {
  return typeof value === 'string' && (LAYER_KEYS as readonly string[]).includes(value);
}

/** Position of each layer in the request path, top (edge) to bottom (data). */
export const LAYER_ORDER: Record<LayerKey, number> = {
  edge: 0,
  app: 1,
  core: 2,
  data: 3,
};

/** Options for Payload `select` fields (admin captions, not public copy). */
export const LAYER_SELECT_OPTIONS: { label: string; value: LayerKey }[] = [
  { label: 'Edge', value: 'edge' },
  { label: 'App / BFF', value: 'app' },
  { label: 'Core / CMS', value: 'core' },
  { label: 'Data / State', value: 'data' },
];
