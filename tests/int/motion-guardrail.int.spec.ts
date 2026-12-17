import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Plankopf Gate 1, Task 3 — dekorative Motion ist aus dem CSS entfernt, der
 * Guardrail-Mechanismus (`motion-assets` / `no-animations`) bleibt für die
 * einmalige Anfrage-Linie (Gate 2). Reiner Datei-Test, keine DB, kein Build.
 */

const ROOT = process.cwd();
const RAW_CSS = readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8');
const CSS = RAW_CSS.replace(/\/\*[\s\S]*?\*\//g, '');

describe('globals.css: keine dekorative Motion', () => {
  it.each([
    '@keyframes blink',
    '@keyframes status-pulse',
    '@keyframes live-dot-pulse',
    '@keyframes flow-pulse',
    '@keyframes border-glint',
    '@keyframes decode-in',
    '--animate-blink',
    '--animate-status-pulse',
    'data-reveal',
    'data-decode',
    '--mouse-x',
    '--mouse-y',
    'scroll-progress',
    'animation-timeline',
    '--rail-progress',
  ])('enthält nicht: %s', (needle) => {
    expect(CSS).not.toContain(needle);
  });

  it('versteckt nirgends per opacity:0 einen Startzustand (data-Attribut-Selektoren)', () => {
    expect(CSS).not.toMatch(/\[data-[a-z-]+[^\]]*\][^{]*\{[^}]*opacity:\s*0(\.\d+)?\s*[;}]/);
  });

  it('enthält --motion-draw: 900ms (einzige erlaubte Zeichen-Animation)', () => {
    expect(CSS).toContain('--motion-draw: 900ms');
  });

  it('der prefers-reduced-motion-Block bleibt (generische Dauer-Kürzung)', () => {
    expect(CSS).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(CSS).toContain('animation-duration: 0.001ms');
    expect(CSS).toContain('transition-duration: 0.001ms');
  });

  it('Klammern sind balanciert (Kahlschlag-Schnitte)', () => {
    const open = CSS.split('{').length - 1;
    const close = CSS.split('}').length - 1;
    expect(open).toBe(close);
  });

  it('dark: folgt der .dark-Klasse, nicht dem OS-Farbschema', () => {
    expect(CSS).toContain('@custom-variant dark (&:where(.dark, .dark *));');
  });
});

describe('MOTION_BOOTSTRAP (Gate 2 braucht ihn)', () => {
  // DocumentShell zieht next/font — im Vitest nicht importierbar, daher Quelltext.
  const source = readFileSync(path.join(ROOT, 'src/components/layout/DocumentShell.tsx'), 'utf8');
  const match = /export const MOTION_BOOTSTRAP = `([^`]*)`;/.exec(source);

  it('ist exportiert', () => {
    expect(match).not.toBeNull();
  });

  it('setzt motion-assets und no-animations', () => {
    const bootstrap = match?.[1] ?? '';
    expect(bootstrap).toContain('motion-assets');
    expect(bootstrap).toContain('no-animations');
  });

  it('motionEnabled() bleibt exportiert', () => {
    const hook = readFileSync(path.join(ROOT, 'src/hooks/useScrollReveal.ts'), 'utf8');
    expect(hook).toMatch(/export function motionEnabled/);
  });
});
