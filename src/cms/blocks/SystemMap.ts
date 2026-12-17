import type { ArrayField, Block } from 'payload';
import { LAYER_KEYS, LAYER_SELECT_OPTIONS } from '../../lib/layers';

/** Every layer key must occur exactly once. */
const validateLayers: NonNullable<ArrayField['validate']> = (value) => {
  const rows = Array.isArray(value) ? (value as { layer?: unknown }[]) : [];
  const seen = rows.map((row) => row?.layer);
  const complete =
    seen.length === LAYER_KEYS.length &&
    LAYER_KEYS.every((key) => seen.filter((layer) => layer === key).length === 1);
  return complete || 'Each layer (edge, app, core, data) must appear exactly once.';
};

export const SystemMap: Block = {
  slug: 'systemMap',
  labels: {
    singular: 'System Map',
    plural: 'System Maps',
  },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'intro', type: 'textarea' },
    {
      name: 'layers',
      type: 'array',
      minRows: 4,
      maxRows: 4,
      validate: validateLayers,
      admin: { description: 'Exactly one row per layer: edge, app, core, data' },
      fields: [
        { name: 'layer', type: 'select', required: true, options: LAYER_SELECT_OPTIONS },
        { name: 'title', type: 'text', required: true },
        { name: 'summary', type: 'textarea', required: true },
        {
          name: 'evidence',
          type: 'array',
          maxRows: 3,
          fields: [{ name: 'text', type: 'text', required: true }],
        },
      ],
    },
  ],
};

export { validateLayers };
