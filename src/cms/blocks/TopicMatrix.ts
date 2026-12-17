import type { Block } from 'payload';
import { validateHref } from '../../lib/safeHref';

export const TopicMatrix: Block = {
  slug: 'topicMatrix',
  labels: {
    singular: 'Topic Matrix',
    plural: 'Topic Matrices',
  },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'intro', type: 'textarea' },
    {
      name: 'offered',
      type: 'array',
      maxRows: 8,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
      ],
    },
    {
      name: 'notOffered',
      type: 'array',
      maxRows: 6,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
      ],
    },
    { name: 'ctaLabel', type: 'text' },
    { name: 'ctaLink', type: 'text', validate: validateHref },
  ],
};
