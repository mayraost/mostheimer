import type { Block } from 'payload';

export const BeyondWork: Block = {
  slug: 'beyondWork',
  labels: {
    singular: 'Beyond Work',
    plural: 'Beyond Work',
  },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'intro', type: 'textarea' },
    {
      name: 'flow',
      type: 'group',
      fields: [
        { name: 'trigger', type: 'text', required: true },
        { name: 'condition', type: 'text', required: true },
        { name: 'action', type: 'text', required: true },
        { name: 'fallback', type: 'text', required: true },
      ],
    },
    {
      name: 'principles',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
    { name: 'closing', type: 'text' },
  ],
};
