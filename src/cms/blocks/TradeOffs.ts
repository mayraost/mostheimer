import type { Block, Field } from 'payload';

const stanceGroup = (name: 'code' | 'team'): Field => ({
  name,
  type: 'group',
  fields: [
    { name: 'stance', type: 'textarea', required: true },
    { name: 'changeMind', type: 'textarea' },
  ],
});

export const TradeOffs: Block = {
  slug: 'tradeOffs',
  labels: {
    singular: 'Trade-offs',
    plural: 'Trade-offs',
  },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'intro', type: 'textarea' },
    {
      name: 'pairs',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      fields: [
        { name: 'poleA', type: 'text', required: true },
        { name: 'poleB', type: 'text', required: true },
        stanceGroup('code'),
        stanceGroup('team'),
      ],
    },
  ],
};
