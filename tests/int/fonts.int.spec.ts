import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import { compile } from '@tailwindcss/node';
import { describe, expect, it } from 'vitest';

/**
 * Font invariants (Plankopf): Schibsted Grotesk (display), Atkinson
 * Hyperlegible Next (text), Atkinson Hyperlegible Mono (data), all via
 * `next/font/google`. Pure source checks — no DOM, no DB, no build.
 */
const ROOT = path.resolve(__dirname, '../..');
const read = (file: string): string => readFileSync(path.join(ROOT, file), 'utf8');

/** Returns the declaration block that starts at `selector {`. */
function blockOf(css: string, selector: string, mustContain: string): string {
  let from = 0;
  for (;;) {
    const start = css.indexOf(`${selector} {`, from);
    if (start === -1) throw new Error(`no \`${selector} {\` block containing ${mustContain}`);
    const end = css.indexOf('\n}', start);
    const block = css.slice(start, end);
    if (block.includes(mustContain)) return block;
    from = start + 1;
  }
}

describe('next/font setup (src/components/layout/fonts.ts)', () => {
  const source = read('src/components/layout/fonts.ts');

  it('loads exactly the three Plankopf families from next/font/google', () => {
    expect(source).toMatch(/Schibsted_Grotesk/);
    expect(source).toMatch(/Atkinson_Hyperlegible_Next/);
    expect(source).toMatch(/Atkinson_Hyperlegible_Mono/);
    expect(source.match(/from 'next\/font\/google'/g)).toHaveLength(1);
  });

  it('exposes the documented CSS variable names', () => {
    expect(source).toContain("variable: '--font-schibsted'");
    expect(source).toContain("variable: '--font-atkinson'");
    expect(source).toContain("variable: '--font-atkinson-mono'");
  });

  it('uses display optional for Schibsted (hero CLS) and swap for the rest', () => {
    const call = (name: string): string => {
      const start = source.indexOf(`${name}({`);
      expect(start, name).toBeGreaterThan(-1);
      return source.slice(start, source.indexOf('});', start));
    };
    expect(call('Schibsted_Grotesk')).toContain("display: 'optional'");
    expect(call('Atkinson_Hyperlegible_Next')).toContain("display: 'swap'");
    expect(call('Atkinson_Hyperlegible_Mono')).toContain("display: 'swap'");
  });

  it('puts all three variable classes on the body class', () => {
    expect(source).toMatch(/BODY_FONT_CLASS =[^\n]*schibstedGrotesk\.variable/);
    expect(source).toMatch(/BODY_FONT_CLASS =[^\n]*atkinsonNext\.variable/);
    expect(source).toMatch(/BODY_FONT_CLASS =[^\n]*atkinsonMono\.variable/);
  });
});

describe('font stack tokens (src/app/globals.css)', () => {
  const css = read('src/app/globals.css');

  it('defines the stacks in the body scope, next to the next/font classes', () => {
    const body = blockOf(css, 'body', '--font-heading');
    expect(body).toContain('var(--font-schibsted)');
    expect(body).toContain('var(--font-atkinson)');
    expect(body).toContain('var(--font-atkinson-mono)');
    expect(body).toMatch(/--font-heading:\s*var\(--font-schibsted-stack\)/);
    expect(body).toMatch(/--font-body:\s*var\(--font-atkinson-stack\)/);
    expect(body).toMatch(/--font-mono:\s*var\(--font-atkinson-mono-stack\)/);
  });

  it('erzeugt echte font-heading/font-body/font-mono-Utilities (kein stiller No-op)', async () => {
    // Tailwind erzeugt `font-<name>` nur für `@theme`-Tokens; die Rollen liegen
    // im body-Scope. Ohne `@utility font-heading` lief alles mit dieser Klasse
    // außer h1–h6 in Atkinson (gemessen 18.12.2026).
    const compiler = await compile(css, {
      base: path.join(ROOT, 'src/app'),
      onDependency: () => undefined,
    });
    const out = compiler.build(['font-heading', 'font-body', 'font-mono']);
    expect(out).toMatch(/\.font-heading\s*\{\s*font-family:\s*var\(--font-heading\)/);
    expect(out).toMatch(/\.font-body\s*\{\s*font-family:\s*var\(--font-body\)/);
    expect(out).toMatch(/\.font-mono\s*\{\s*font-family:\s*var\(--font-mono\)/);
  });

  it('never references the next/font variables from :root (invalid at computed-value time)', () => {
    for (const match of css.matchAll(/:root \{[^}]*\}/g)) {
      expect(match[0]).not.toMatch(/var\(--font-(schibsted|atkinson)/);
    }
  });

  it('declares and uses the metric-adjusted fallback faces', () => {
    for (const family of ['Atkinson Hyperlegible Next Fallback', 'Atkinson Mono Fallback']) {
      const face = css.indexOf(`font-family: '${family}'`);
      expect(face, family).toBeGreaterThan(-1);
      expect(css.slice(face - 20, face + 400), family).toMatch(/size-adjust/);
    }
    const body = blockOf(css, 'body', '--font-atkinson-stack');
    expect(body).toContain("'Atkinson Hyperlegible Next Fallback'");
    expect(body).toContain("'Atkinson Mono Fallback'");
  });
});

describe('retired font names', () => {
  const SCAN_DIRS = ['src', '.storybook', 'scripts'];
  const SKIP_DIRS = new Set(['node_modules', '.next', 'storybook']);
  const RETIRED = /space[ _-]?grotesk|jetbrains/i;

  function walk(dir: string, out: string[]): void {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) {
        // `src/public/**` holds generated assets (incl. the built Storybook).
        if (SKIP_DIRS.has(name) || full === path.join(ROOT, 'src/public')) continue;
        walk(full, out);
      } else if (/\.(tsx?|css|html|mjs|js|json|svg|md)$/.test(name)) {
        out.push(full);
      }
    }
  }

  it('no longer appear in src/, .storybook/ or scripts/ (except lines marked historical)', () => {
    const files: string[] = [];
    for (const dir of SCAN_DIRS) walk(path.join(ROOT, dir), files);
    const offenders: string[] = [];
    for (const file of files) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, index) => {
          if (RETIRED.test(line) && !/historical/i.test(line)) {
            offenders.push(`${path.relative(ROOT, file)}:${index + 1}`);
          }
        });
    }
    expect(offenders).toEqual([]);
  });

  it('the generated standalone lockup uses the new families', () => {
    const svg = read('src/public/logo-lockup.svg');
    expect(svg).not.toMatch(RETIRED);
  });
});
