import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { isLayerKey, LAYER_KEYS, LAYER_ORDER, LAYER_SELECT_OPTIONS } from '../../src/lib/layers';
import { COPY_KEYS } from '../../src/lib/translations';

describe('layers', () => {
  it('has a public name copy key for every layer', () => {
    for (const key of LAYER_KEYS) {
      expect(Object.keys(COPY_KEYS), `layers.${key}.name`).toContain(`layers.${key}.name`);
    }
  });

  it('exposes exactly the layer keys as admin select options', () => {
    expect(LAYER_SELECT_OPTIONS.map((option) => option.value)).toEqual([...LAYER_KEYS]);
    expect(new Set(LAYER_SELECT_OPTIONS.map((option) => option.label)).size).toBe(
      LAYER_KEYS.length,
    );
  });

  it('orders every layer uniquely, top to bottom', () => {
    expect(Object.keys(LAYER_ORDER).sort()).toEqual([...LAYER_KEYS].sort());
    const positions = LAYER_KEYS.map((key) => LAYER_ORDER[key]);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(new Set(positions).size).toBe(LAYER_KEYS.length);
  });

  it('narrows unknown values with isLayerKey', () => {
    expect(isLayerKey('edge')).toBe(true);
    expect(isLayerKey('Edge')).toBe(false);
    expect(isLayerKey('')).toBe(false);
    expect(isLayerKey(undefined)).toBe(false);
    expect(isLayerKey(0)).toBe(false);
  });

  it('stays client-safe: no next/* or payload imports', () => {
    const source = readFileSync(path.resolve(__dirname, '../../src/lib/layers.ts'), 'utf8');
    expect(source).not.toMatch(/from\s+['"](next|payload)(\/|['"])/);
    expect(source).not.toMatch(/from\s+['"]@payloadcms\//);
    expect(source).not.toMatch(/^\s*import\s/m);
  });
});
