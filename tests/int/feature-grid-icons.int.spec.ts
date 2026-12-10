// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { FeatureGrid } from '@/cms/blocks/FeatureGrid';

const MIGRATIONS = path.resolve(process.cwd(), 'src/migrations');

/** Newest drizzle snapshot = the enum values the database has after `migrate`. */
function latestSnapshot(): { enums: Record<string, { values: string[] }> } {
  const file = readdirSync(MIGRATIONS)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .at(-1);
  return JSON.parse(readFileSync(path.join(MIGRATIONS, file as string), 'utf8'));
}

function selectValues(): string[] {
  const features = FeatureGrid.fields.find((f) => 'name' in f && f.name === 'features');
  if (features?.type !== 'array') throw new Error('features array missing');
  const icon = features.fields.find((f) => 'name' in f && f.name === 'iconName');
  if (icon?.type !== 'select') throw new Error('iconName select missing');
  return icon.options.map((o) => (typeof o === 'string' ? o : o.value));
}

describe('FeatureGrid icon select', () => {
  it.each([
    'public.enum_pages_blocks_feature_grid_features_icon_name',
    'public.enum__pages_v_blocks_feature_grid_features_icon_name',
  ])('offers exactly the values of %s', (enumName) => {
    expect(selectValues()).toEqual(latestSnapshot().enums[enumName]?.values);
  });
});
