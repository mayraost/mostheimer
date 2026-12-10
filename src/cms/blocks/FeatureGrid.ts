import type { Block } from 'payload';

import { FEATURE_GRID_ICON_NAMES } from './featureGridIconNames';

export const FeatureGrid: Block = {
  slug: 'featureGrid',
  fields: [
    {
      name: 'heading',
      type: 'text',
    },
    {
      name: 'features',
      type: 'array',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
        },
        {
          name: 'iconName',
          type: 'select',
          options: FEATURE_GRID_ICON_NAMES.map((name) => ({
            label: name,
            value: name,
          })),
          admin: {
            description: 'Lucide icon name (e.g. Star, Heart, CheckCircle)',
          },
        },
      ],
    },
  ],
};
