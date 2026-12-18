import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Plankopf-Design-Tokens (Gate 1, Task 1) — reiner Datei-/Skript-Test, keine
 * DB, kein Build. Er nagelt die Tabellenwerte aus dem Konzept fest, die
 * Kontrastuntergrenzen (WCAG 2.x) und den Light-Default des Theme-Bootstraps.
 */

const ROOT = process.cwd();
const CSS = readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

type TokenName =
  'paper' | 'sheet' | 'ink' | 'slate' | 'sea' | 'sea-wash' | 'signal' | 'line' | 'line-2';

const TOKENS: Record<'light' | 'dark', Record<TokenName, string>> = {
  light: {
    paper: '#EEEFEA',
    sheet: '#FAFAF7',
    ink: '#121C22',
    slate: '#3F4C54',
    sea: '#29534C',
    signal: '#C8261C',
    line: '#C5CBC6',
    'line-2': '#7F8A85',
    'sea-wash': '#DCE5E1',
  },
  dark: {
    paper: '#10161A',
    sheet: '#182024',
    ink: '#E7EAE5',
    slate: '#A7B2AE',
    sea: '#8DB8AD',
    signal: '#FF6A55',
    line: '#2B353A',
    'line-2': '#5F6C70',
    'sea-wash': '#1C2A2B',
  },
};

interface Block {
  selector: string;
  decls: Map<string, string>;
}

/** Leaf-Regelblöcke (ohne Verschachtelung) samt Deklarationen. */
function leafBlocks(css: string): Block[] {
  const blocks: Block[] = [];
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls = new Map<string, string>();
    for (const decl of match[2].split(';')) {
      const idx = decl.indexOf(':');
      if (idx === -1) continue;
      decls.set(decl.slice(0, idx).trim(), decl.slice(idx + 1).trim());
    }
    blocks.push({ selector: match[1].trim(), decls });
  }
  return blocks;
}

const BLOCKS = leafBlocks(CSS);

/** Der Block, der die Roh-Tokens des Modus deklariert. */
function modeBlock(mode: 'light' | 'dark'): Block {
  const found = BLOCKS.find(
    (b) =>
      b.decls.has('--color-paper') &&
      (mode === 'dark' ? b.selector === '.dark' : b.selector.includes(':root')),
  );
  if (!found) throw new Error(`Kein Token-Block für ${mode} in globals.css`);
  return found;
}

const theme = BLOCKS.find((b) => b.selector === '@theme' && b.decls.has('--color-paper'));

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const c = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('Plankopf-Tokens in globals.css', () => {
  for (const mode of ['light', 'dark'] as const) {
    it(`deklariert alle 9 Tokens im ${mode}-Modus mit den Tabellenwerten`, () => {
      const block = modeBlock(mode);
      for (const [name, value] of Object.entries(TOKENS[mode])) {
        expect(block.decls.get(`--color-${name}`)?.toLowerCase(), `${mode}: ${name}`).toBe(
          value.toLowerCase(),
        );
      }
    });
  }

  it('setzt :root auf Light, .dark auf Nachtausgabe und hält .light als Alias', () => {
    expect(modeBlock('light').selector).toMatch(/:root/);
    expect(modeBlock('light').selector).toMatch(/\.light/);
    expect(modeBlock('light').decls.get('color-scheme')).toBe('light');
    expect(modeBlock('dark').decls.get('color-scheme')).toBe('dark');
  });

  it('hält die Tailwind-Utilities (@theme) auf den Light-Werten', () => {
    expect(theme, '@theme-Block mit --color-paper fehlt').toBeDefined();
    for (const [name, value] of Object.entries(TOKENS.light)) {
      expect(theme?.decls.get(`--color-${name}`)?.toLowerCase(), name).toBe(value.toLowerCase());
    }
  });

  it('nutzt weder !important auf Token-Overrides noch einen prefers-color-scheme-Tokenblock', () => {
    for (const mode of ['light', 'dark'] as const) {
      for (const [prop, value] of modeBlock(mode).decls) {
        if (prop.startsWith('--color-')) expect(value).not.toMatch(/!important/);
      }
    }
    expect(CSS).not.toMatch(/prefers-color-scheme/);
  });

  it('enthält keine Alt-Werte (Emerald/Cyan/Neon-Familie)', () => {
    // Kommentare sind bereits entfernt (CSS). Seit Gate 2 (Task 9) sind auch
    // die Alias-NAMEN `--color-accent-emerald/-cyan` weg: weder Namen noch
    // Werte der Alt-Familie bleiben.
    const values = CSS.toLowerCase();
    const forbiddenHex = [
      '10b981',
      '34d399',
      '059669',
      '06b6d4',
      '22d3ee',
      '0891b2',
      '0e7490',
      '0d9488',
      '0ea5e9',
      '0284c7',
    ];
    for (const hex of forbiddenHex) expect(values, `#${hex}`).not.toContain(`#${hex}`);
    for (const triple of ['16,185,129', '6,182,212', '52,211,153', '34,211,238']) {
      const pattern = new RegExp(triple.split(',').join(',\\s*'));
      expect(values, triple).not.toMatch(pattern);
    }
    expect(values).not.toMatch(/emerald|cyan/);
  });

  it('setzt Radien auf 0', () => {
    for (const block of BLOCKS.filter((b) => b.selector === '@theme')) {
      for (const key of ['--radius-card', '--radius-container']) {
        if (block.decls.has(key)) expect(block.decls.get(key)).toBe('0');
      }
    }
    expect(theme).toBeDefined();
    expect(BLOCKS.some((b) => b.decls.get('--radius-card') === '0')).toBe(true);
    expect(BLOCKS.some((b) => b.decls.get('--radius-container') === '0')).toBe(true);
  });

  it('definiert den globalen Fokus-Ring: 2 px sea, 3 px Abstand', () => {
    const focus = BLOCKS.find((b) => b.selector === ':focus-visible');
    expect(focus?.decls.get('outline')).toBe('2px solid var(--color-sea)');
    expect(focus?.decls.get('outline-offset')).toBe('3px');
  });

  it('lässt keine abweichende outline-Farbe auf :focus-visible zu', () => {
    for (const block of BLOCKS.filter((b) => b.selector.includes(':focus-visible'))) {
      for (const prop of ['outline', 'outline-color']) {
        const value = block.decls.get(prop);
        if (value === undefined || value === 'none') continue;
        expect(value, `${block.selector} { ${prop} }`).toMatch(/var\(--color-sea\)/);
      }
    }
  });
});

describe('Kontrast (WCAG)', () => {
  for (const mode of ['light', 'dark'] as const) {
    const t = TOKENS[mode];
    const pairs: [string, string, string, number][] = [
      ['ink', t.ink, t.paper, 7],
      ['slate', t.slate, t.paper, 7],
      ['sea', t.sea, t.paper, 7],
      ['sea auf sheet', t.sea, t.sheet, 7],
      ['signal', t.signal, t.paper, 4.5],
    ];
    for (const [label, fg, bg, min] of pairs) {
      it(`${mode}: ${label} ≥ ${min}:1`, () => {
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
      });
    }
  }

  it('legacy *-foreground-Paare bleiben ≥ 4,5:1 (Gate 2 ersetzt die Blöcke erst später)', () => {
    // Mapping laut Brief: primary/accent/success/info = sea, secondary/warning =
    // slate, error = signal; jeweils Text = paper.
    for (const mode of ['light', 'dark'] as const) {
      const t = TOKENS[mode];
      for (const bg of [t.sea, t.slate, t.signal]) {
        expect(contrast(t.paper, bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('mappt Legacy-Tokens per var() in jedem Modus-Scope', () => {
    const expected: Record<string, string> = {
      '--color-background': 'paper',
      '--color-surface': 'sheet',
      '--color-surface-raised': 'sea-wash',
      '--color-header': 'sheet',
      '--color-foreground': 'ink',
      '--color-text': 'ink',
      '--color-muted-foreground': 'slate',
      '--color-border': 'line',
      '--color-border-strong': 'line-2',
      '--color-primary': 'sea',
      '--color-primary-hover': 'ink',
      '--color-primary-muted': 'sea-wash',
      '--color-primary-foreground': 'paper',
      '--color-secondary': 'slate',
      '--color-secondary-hover': 'ink',
      '--color-secondary-foreground': 'paper',
      '--color-accent': 'sea',
      '--color-accent-foreground': 'paper',
      '--color-success': 'sea',
      '--color-info': 'sea',
      '--color-warning': 'slate',
      '--color-error': 'signal',
    };
    // Block, der die Legacy-Namen pro Element auflöst (gleiche Selektoren wie
    // die Modus-Blöcke, damit .dark-Wrapper in Storybook korrekt auflösen).
    const mapping = BLOCKS.find(
      (b) => b.decls.has('--color-background') && b.selector.includes('.dark'),
    );
    expect(mapping, 'Legacy-Mapping-Block (:root, .light, .dark) fehlt').toBeDefined();
    for (const [legacy, token] of Object.entries(expected)) {
      expect(mapping?.decls.get(legacy), legacy).toBe(`var(--color-${token})`);
    }
  });
});

describe('THEME_BOOTSTRAP', () => {
  const source = readFileSync(path.join(ROOT, 'src/components/layout/DocumentShell.tsx'), 'utf8');
  const script = /export const THEME_BOOTSTRAP = `([^`]*)`/.exec(source)?.[1] ?? '';

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.className = '';
  });

  function run(): string[] {
    new Function(script)();
    return Array.from(document.documentElement.classList);
  }

  it('ist als Konstante auffindbar und fällt auf light zurück', () => {
    expect(script).not.toBe('');
    expect(script).toContain(":'light'");
    expect(script).toContain("classList.add('light')");
  });

  it('wählt light bei fehlendem oder ungültigem localStorage.theme', () => {
    expect(run()).toEqual(['light']);
    document.documentElement.className = '';
    localStorage.setItem('theme', 'neon');
    expect(run()).toEqual(['light']);
  });

  it('respektiert gespeichertes dark', () => {
    localStorage.setItem('theme', 'dark');
    expect(run()).toEqual(['dark']);
  });

  it('löst system über prefers-color-scheme auf', () => {
    localStorage.setItem('theme', 'system');
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(run()).toEqual(['dark']);
    document.documentElement.className = '';
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(run()).toEqual(['light']);
  });

  it('rendert die SSR-<html> ohne Dark-Klasse', () => {
    expect(source).not.toMatch(/<html[^>]*className="dark"/);
    expect(source).toMatch(/<html[^>]*className="light"/);
  });
});

describe('FONT_SIZE_BOOTSTRAP (large-font vor dem ersten Paint)', () => {
  const source = readFileSync(path.join(ROOT, 'src/components/layout/DocumentShell.tsx'), 'utf8');
  const provider = readFileSync(path.join(ROOT, 'src/components/SettingsProvider.tsx'), 'utf8');
  const script = /export const FONT_SIZE_BOOTSTRAP = `([^`]*)`/.exec(source)?.[1] ?? '';

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.className = '';
  });

  function run(): string[] {
    new Function(script)();
    return Array.from(document.documentElement.classList);
  }

  it('liest denselben Schlüssel/Wert wie der SettingsProvider', () => {
    expect(script).toContain("localStorage.getItem('fontSize')==='large'");
    expect(provider).toContain("localStorage.getItem('fontSize')");
    expect(provider).toContain("root.classList.toggle('large-font', fontSize === 'large')");
  });

  it('setzt html.large-font nur bei gespeichertem large', () => {
    expect(run()).toEqual([]);
    localStorage.setItem('fontSize', 'normal');
    expect(run()).toEqual([]);
    localStorage.setItem('fontSize', 'huge');
    expect(run()).toEqual([]);
    localStorage.setItem('fontSize', 'large');
    expect(run()).toEqual(['large-font']);
  });

  it('wirft nicht, wenn localStorage gesperrt ist', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
    });
    expect(() => run()).not.toThrow();
    expect(document.documentElement.classList.contains('large-font')).toBe(false);
  });

  it('läuft im <head> direkt nach dem Theme-Bootstrap (vor dem ersten Paint)', () => {
    const head = /<head>([\s\S]*?)<\/head>/.exec(source)?.[1] ?? '';
    const theme = head.indexOf('__html: THEME_BOOTSTRAP');
    const font = head.indexOf('__html: FONT_SIZE_BOOTSTRAP');
    expect(theme).toBeGreaterThan(-1);
    expect(font).toBeGreaterThan(theme);
    expect(source).toMatch(/<html[^>]*suppressHydrationWarning/);
  });
});

describe('Fokus-Abstand', () => {
  /** Rekursiv alle .ts/.tsx unter src/, ohne Stories und Build-Artefakte. */
  function sourceFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return entry.name === 'storybook' || entry.name === 'node_modules' ? [] : sourceFiles(full);
      }
      return /\.tsx?$/.test(entry.name) && !/\.stories\.tsx?$/.test(entry.name) ? [full] : [];
    });
  }

  it('erlaubt in src nur outline-offset-3 (globale Regel: 3 px Abstand außen)', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(path.join(ROOT, 'src'))) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(/outline-offset-(?!3(?![\w.[-]))[^\s'"`]*/g)) {
        offenders.push(`${path.relative(ROOT, file)}: ${match[0]}`);
      }
    }
    expect(
      offenders,
      'Fokus-Ring: `outline-offset` muss 3 px sein (globals.css :focus-visible). Utility überschreibt die globale Regel — `outline-offset-3` verwenden.',
    ).toEqual([]);
  });
});
