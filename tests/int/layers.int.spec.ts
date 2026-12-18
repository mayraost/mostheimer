import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { isLayerKey, LAYER_KEYS, LAYER_ORDER, LAYER_SELECT_OPTIONS } from '../../src/lib/layers';
import { COPY_KEYS } from '../../src/lib/translations';

// Stub the cached reader (it needs the Next runtime). Every call is recorded and
// answers with its own key, so a loader that forgets a field or reads the wrong
// key shows up as an empty field or an unrequested key.
const requestedKeys = vi.hoisted(() => new Set<string>());

vi.mock('../../src/lib/translations.server', () => ({
  getCachedTranslation: async (_locale: string, key: string) => {
    requestedKeys.add(key);
    return key;
  },
  getCachedTranslationList: async () => [],
  getCachedCommandItemCopy: async () => ({ label: '', keywords: [] }),
}));

import {
  loadBeyondWorkCopy,
  loadPlanHeroCopy,
  loadSystemMapCopy,
  loadTimelineCopy,
  loadTopicMatrixCopy,
  loadTradeOffsCopy,
} from '../../src/lib/translationBundles.server';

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

  it('reaches every Plankopf copy key through a loader, with non-empty fields', async () => {
    const [planHero, systemMap, tradeOffs, beyondWork, topicMatrix, timeline] = await Promise.all([
      loadPlanHeroCopy('en'),
      loadSystemMapCopy('en'),
      loadTradeOffsCopy('en'),
      loadBeyondWorkCopy('en'),
      loadTopicMatrixCopy('en'),
      loadTimelineCopy('en'),
    ]);

    const prefixes = [
      'layers.',
      'blocks.planHero.',
      'blocks.systemMap.',
      'blocks.tradeOffs.',
      'blocks.beyondWork.',
      'blocks.topicMatrix.',
    ];
    const exact = ['blocks.timeline.referencesLabel', 'blocks.timeline.layerMarkerLabel'];
    const expected = Object.keys(COPY_KEYS).filter(
      (key) => prefixes.some((prefix) => key.startsWith(prefix)) || exact.includes(key),
    );
    expect(expected.length).toBeGreaterThan(0);

    const unreached = expected.filter((key) => !requestedKeys.has(key));
    expect(unreached).toEqual([]);

    const leaves = (value: unknown): unknown[] =>
      typeof value === 'object' && value !== null ? Object.values(value).flatMap(leaves) : [value];
    for (const bundle of [planHero, systemMap, tradeOffs, beyondWork, topicMatrix, timeline]) {
      for (const leaf of leaves(bundle)) {
        expect(typeof leaf).toBe('string');
        expect((leaf as string).length).toBeGreaterThan(0);
      }
    }
    for (const key of LAYER_KEYS) {
      expect(planHero.layerNames[key]).toBe(`layers.${key}.name`);
      expect(systemMap.layerNames[key]).toBe(`layers.${key}.name`);
      expect(timeline.layerNames[key]).toBe(`layers.${key}.name`);
    }
  });
});
