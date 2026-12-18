import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Guard (Plankopf Gate 2, Task 9): the old dark-industrial vocabulary
 * (Emerald/Cyan, Radien, Schatten, Blur, Puls, rgba-Farben) darf in
 * Komponenten, die über Gate 4 hinaus bleiben, nicht wieder auftauchen.
 *
 * Gescannt wird `src/**\/*.{ts,tsx,css}` ohne Stories, Migrationen, die
 * generierten Payload-Typen, generierte Dateien (`*.generated.ts`) und
 * `src/public` (statische Assets, Storybook-Build).
 */
const ROOT = resolve(process.cwd());
const SRC = join(ROOT, 'src');

const FORBIDDEN = /emerald|cyan|rounded|shadow-|backdrop-blur|animate-pulse|rgba\(/i;

/**
 * Gate 4 löscht diese Dateien; Eintrag danach entfernen.
 *
 * Nur Alt-Blöcke (und ihre ausschließlich von ihnen genutzten Helfer) stehen
 * hier. Alles, was bleibt, muss ohne Treffer auskommen.
 */
const GATE4_ALLOWLIST = [
  'src/components/blocks/ArchitectureDiagramBlock.tsx',
  'src/components/blocks/BentoGridBlock.tsx',
  'src/components/blocks/CaseStudyBlock.tsx',
  'src/components/blocks/FeatureGridBlock.tsx',
  'src/components/blocks/HeroBlock.tsx',
  'src/components/blocks/SkillsetBlock.tsx',
  'src/components/blocks/StatusBlock.tsx',
  'src/components/blocks/TechRadarBlock.tsx',
  'src/components/blocks/TestimonialBlock.tsx',
  // Helfer nur für StatusBlock (Gauge-Ring mit Verlauf + rounded-full).
  'src/components/ui/legacyGauge.tsx',
] as const;

const isExcluded = (rel: string): boolean =>
  rel.endsWith('.stories.tsx') ||
  rel.endsWith('.generated.ts') ||
  rel === 'src/payload-types.ts' ||
  rel.startsWith('src/migrations/') ||
  rel.startsWith('src/public/');

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx|css)$/.test(entry)) out.push(full);
  }
  return out;
}

const scanned = walk(SRC)
  .map((full) => relative(ROOT, full).split('\\').join('/'))
  .filter((rel) => !isExcluded(rel));

const hitsIn = (rel: string): string[] =>
  readFileSync(join(ROOT, rel), 'utf8')
    .split('\n')
    .map((line, i) => ({ line, n: i + 1 }))
    .filter(({ line }) => FORBIDDEN.test(line))
    .map(({ line, n }) => `${rel}:${n}: ${line.trim().slice(0, 120)}`);

describe('legacy design residue', () => {
  it('scannt eine plausible Dateimenge', () => {
    expect(scanned.length).toBeGreaterThan(100);
    expect(scanned).toContain('src/app/globals.css');
  });

  it('hat 0 Treffer außerhalb der Gate-4-Allowlist', () => {
    const allowed = new Set<string>(GATE4_ALLOWLIST);
    const hits = scanned.filter((rel) => !allowed.has(rel)).flatMap(hitsIn);
    expect(hits).toEqual([]);
  });

  it('jeder Allowlist-Eintrag existiert noch (sonst Eintrag entfernen)', () => {
    const missing = GATE4_ALLOWLIST.filter((rel) => !existsSync(join(ROOT, rel)));
    expect(missing).toEqual([]);
  });

  it('jeder Allowlist-Eintrag braucht die Ausnahme noch (sonst Eintrag entfernen)', () => {
    const clean = GATE4_ALLOWLIST.filter(
      (rel) => existsSync(join(ROOT, rel)) && hitsIn(rel).length === 0,
    );
    expect(clean).toEqual([]);
  });
});
