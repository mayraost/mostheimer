import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Regression 17.12.2026: `techSection` was dropped from the public dispatcher
 * (`blocks.tsx`) in #86 while the preview dispatcher kept it, so the privacy,
 * contact, leadership and imprint bodies rendered nothing in production.
 *
 * Both dispatchers must handle exactly the block types the `Page.layout`
 * union declares. Source-level on purpose: the dispatchers are async server
 * components and cannot be rendered without a Next request context.
 */
const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

const caseLabels = (source: string): string[] =>
  [...source.matchAll(/case '([a-zA-Z]+)':/g)].map((m) => m[1]!).sort();

// Every `blockType` literal in the generated types belongs to the layout union
// (no other field in this schema is a blocks field).
const layoutBlockTypes = (): string[] =>
  [
    ...new Set(
      [...read('src/payload-types.ts').matchAll(/blockType: '([a-zA-Z]+)';/g)].map((m) => m[1]!),
    ),
  ].sort();

describe('block dispatcher parity', () => {
  const declared = layoutBlockTypes();

  it('declares block types in the Page layout', () => {
    expect(declared).toContain('techSection');
    expect(declared.length).toBeGreaterThan(10);
  });

  it('public dispatcher handles every declared block type', () => {
    expect(caseLabels(read('src/components/blocks.tsx'))).toEqual(declared);
  });

  it('preview dispatcher handles every declared block type', () => {
    expect(caseLabels(read('src/components/preview/PreviewBlocks.tsx'))).toEqual(declared);
  });
});
