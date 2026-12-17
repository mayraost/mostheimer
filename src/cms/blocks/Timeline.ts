import type { Block } from 'payload';
import { LAYER_SELECT_OPTIONS } from '../../lib/layers';

export const Timeline: Block = {
  slug: 'timeline',
  labels: {
    singular: 'Timeline',
    plural: 'Timelines',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      admin: {
        description: 'Optional section heading',
      },
    },
    {
      name: 'entries',
      type: 'array',
      minRows: 1,
      maxRows: 12,
      fields: [
        {
          name: 'period',
          type: 'text',
          required: true,
          admin: {
            description: 'e.g. "Seit 09/2024 – Heute"',
          },
        },
        {
          name: 'company',
          type: 'text',
          required: true,
        },
        {
          name: 'role',
          type: 'text',
        },
        {
          name: 'highlights',
          type: 'textarea',
        },
      ],
    },
    {
      name: 'referencesHeading',
      type: 'text',
      admin: { description: 'Optional heading above the references list' },
    },
    {
      name: 'references',
      type: 'array',
      maxRows: 8,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'period', type: 'text', required: true },
        {
          name: 'description',
          type: 'text',
          admin: {
            description: 'Optional on purpose: fill only when agreed with the employer/client.',
          },
        },
        {
          name: 'layers',
          type: 'select',
          hasMany: true,
          options: LAYER_SELECT_OPTIONS,
          admin: {
            description: 'Optional on purpose: fill only when agreed with the employer/client.',
          },
        },
      ],
    },
  ],
};
