import { describe, expect, it } from 'vitest';
import type { ArrayField, Block, Field, SelectField, TextField } from 'payload';

import { allBlocks } from '@/cms/blocks';
import { BeyondWork } from '@/cms/blocks/BeyondWork';
import { PlanHero } from '@/cms/blocks/PlanHero';
import { SystemMap } from '@/cms/blocks/SystemMap';
import { Timeline } from '@/cms/blocks/Timeline';
import { TopicMatrix } from '@/cms/blocks/TopicMatrix';
import { TradeOffs } from '@/cms/blocks/TradeOffs';
import { LAYER_SELECT_OPTIONS } from '@/lib/layers';
import { validateHref } from '@/lib/safeHref';

function field<T extends Field>(fields: Field[], name: string): T {
  const found = fields.find((f) => 'name' in f && f.name === name);
  if (!found) throw new Error(`field ${name} not found`);
  return found as T;
}

type Validate = (value: unknown, options: Record<string, unknown>) => unknown;
const callValidate = (fn: unknown, value: unknown, options: Record<string, unknown> = {}) =>
  (fn as Validate)(value, options);

describe('Plankopf blocks: registration', () => {
  it('registers all five slugs in allBlocks, right after hero', () => {
    const slugs = allBlocks.map((b: Block) => b.slug);
    expect(slugs.slice(0, 6)).toEqual([
      'hero',
      'planHero',
      'systemMap',
      'tradeOffs',
      'beyondWork',
      'topicMatrix',
    ]);
  });
});

describe('Plankopf blocks: link fields', () => {
  it('uses validateHref on every link field', () => {
    expect(field<TextField>(PlanHero.fields, 'primaryLink').validate).toBe(validateHref);
    expect(field<TextField>(PlanHero.fields, 'secondaryLink').validate).toBe(validateHref);
    expect(field<TextField>(TopicMatrix.fields, 'ctaLink').validate).toBe(validateHref);
  });
});

describe('planHero', () => {
  const portrait = field<Extract<Field, { type: 'group' }>>(PlanHero.fields, 'portrait');
  const alt = field<TextField>(portrait.fields, 'alt');
  const error = 'Alt text is required when a portrait is set.';

  it('allows everything without a portrait image', () => {
    expect(callValidate(alt.validate, '', { siblingData: {} })).toBe(true);
    expect(callValidate(alt.validate, undefined, { siblingData: { image: null } })).toBe(true);
  });

  it('rejects empty or whitespace alt when an image is set', () => {
    expect(callValidate(alt.validate, '', { siblingData: { image: 'm1' } })).toBe(error);
    expect(callValidate(alt.validate, '   ', { siblingData: { image: 'm1' } })).toBe(error);
    expect(callValidate(alt.validate, undefined, { siblingData: { image: 'm1' } })).toBe(error);
  });

  it('treats real upload values (id or populated object) as a set image', () => {
    for (const image of [42, { id: 42 }]) {
      expect(callValidate(alt.validate, '', { siblingData: { image } })).toBe(error);
      expect(callValidate(alt.validate, '  ', { siblingData: { image } })).toBe(error);
      expect(callValidate(alt.validate, 'Portrait', { siblingData: { image } })).toBe(true);
    }
    for (const image of [null, undefined]) {
      expect(callValidate(alt.validate, undefined, { siblingData: { image } })).toBe(true);
    }
  });

  it('accepts alt text when an image is set', () => {
    expect(callValidate(alt.validate, 'Portrait', { siblingData: { image: 'm1' } })).toBe(true);
  });

  it('limits the plan header to four cells', () => {
    expect(field<ArrayField>(PlanHero.fields, 'planHeader').maxRows).toBe(4);
  });
});

describe('systemMap', () => {
  const layers = field<ArrayField>(SystemMap.fields, 'layers');
  const error = 'Each layer (edge, app, core, data) must appear exactly once.';
  const rows = (...keys: string[]) => keys.map((layer) => ({ layer }));

  it('fixes the row count to four', () => {
    expect(layers.minRows).toBe(4);
    expect(layers.maxRows).toBe(4);
  });

  it('accepts the complete set in any order', () => {
    expect(callValidate(layers.validate, rows('edge', 'app', 'core', 'data'))).toBe(true);
    expect(callValidate(layers.validate, rows('data', 'core', 'app', 'edge'))).toBe(true);
  });

  it('rejects duplicates, missing, unknown and empty sets', () => {
    expect(callValidate(layers.validate, rows('edge', 'edge', 'core', 'data'))).toBe(error);
    expect(callValidate(layers.validate, rows('edge', 'app', 'core'))).toBe(error);
    expect(callValidate(layers.validate, rows('edge', 'app', 'core', 'cache'))).toBe(error);
    expect(callValidate(layers.validate, undefined)).toBe(error);
  });

  it('uses LAYER_SELECT_OPTIONS for the layer select', () => {
    const select = field<SelectField>(layers.fields, 'layer');
    expect(select.options).toBe(LAYER_SELECT_OPTIONS);
    expect(select.required).toBe(true);
    expect(field<ArrayField>(layers.fields, 'evidence').maxRows).toBe(3);
  });
});

describe('timeline references', () => {
  const references = field<ArrayField>(Timeline.fields, 'references');

  it('adds an optional, bounded references list', () => {
    expect(references.maxRows).toBe(8);
    expect(field<TextField>(Timeline.fields, 'referencesHeading').type).toBe('text');
    const description = field<TextField>(references.fields, 'description');
    expect(description.required).toBeFalsy();
    expect(field<TextField>(references.fields, 'name').required).toBe(true);
    expect(field<TextField>(references.fields, 'period').required).toBe(true);
  });

  it('uses optional multi-select layers from LAYER_SELECT_OPTIONS', () => {
    const layers = field<SelectField>(references.fields, 'layers');
    expect(layers.hasMany).toBe(true);
    expect(layers.required).toBeFalsy();
    expect(layers.options).toBe(LAYER_SELECT_OPTIONS);
  });

  it('keeps the existing fields', () => {
    expect(Timeline.fields.map((f) => ('name' in f ? f.name : ''))).toEqual(
      expect.arrayContaining(['heading', 'entries']),
    );
  });
});

describe('tradeOffs / beyondWork / topicMatrix limits', () => {
  it('bounds the trade-off pairs 1..6', () => {
    const pairs = field<ArrayField>(TradeOffs.fields, 'pairs');
    expect([pairs.minRows, pairs.maxRows]).toEqual([1, 6]);
    expect(field<Extract<Field, { type: 'group' }>>(pairs.fields, 'code').fields).toHaveLength(2);
    expect(field<Extract<Field, { type: 'group' }>>(pairs.fields, 'team').fields).toHaveLength(2);
  });

  it('bounds principles and matrix lists', () => {
    expect(field<ArrayField>(BeyondWork.fields, 'principles').maxRows).toBe(4);
    expect(field<ArrayField>(TopicMatrix.fields, 'offered').maxRows).toBe(8);
    expect(field<ArrayField>(TopicMatrix.fields, 'notOffered').maxRows).toBe(6);
  });
});
