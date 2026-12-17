import type { Block, TextFieldSingleValidation } from 'payload';
import { validateHref } from '../../lib/safeHref';

/** A portrait needs alt text; without a portrait every field stays optional. */
const validatePortraitAlt: TextFieldSingleValidation = (value, { siblingData }) => {
  const image = (siblingData as { image?: unknown } | undefined)?.image;
  const alt = typeof value === 'string' ? value.trim() : '';
  if (image && !alt) return 'Alt text is required when a portrait is set.';
  return true;
};

export const PlanHero: Block = {
  slug: 'planHero',
  labels: {
    singular: 'Plan Hero',
    plural: 'Plan Heroes',
  },
  fields: [
    {
      name: 'roleLine',
      type: 'text',
      required: true,
      admin: { description: 'Short role line above the heading' },
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
    },
    {
      name: 'subline',
      type: 'textarea',
      required: true,
    },
    {
      name: 'primaryLabel',
      type: 'text',
      admin: { description: 'Primary pill button; rendered only when label and link are set' },
    },
    {
      name: 'primaryLink',
      type: 'text',
      validate: validateHref,
    },
    {
      name: 'secondaryLabel',
      type: 'text',
      admin: { description: 'Secondary pill button; rendered only when label and link are set' },
    },
    {
      name: 'secondaryLink',
      type: 'text',
      validate: validateHref,
    },
    {
      name: 'availability',
      type: 'text',
      admin: { description: 'Optional availability note' },
    },
    {
      name: 'planHeader',
      type: 'array',
      maxRows: 4,
      admin: { description: 'Title-block cells of the plan header (max. 4)' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
      ],
    },
    {
      name: 'bandText',
      type: 'textarea',
      admin: { description: 'Transition band below the fold' },
    },
    {
      name: 'portrait',
      type: 'group',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media' },
        {
          name: 'alt',
          type: 'text',
          validate: validatePortraitAlt,
          admin: { description: 'Required when an image is set' },
        },
        { name: 'caption', type: 'text' },
      ],
    },
  ],
};

export { validatePortraitAlt };
