import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { contrastLevel, contrastRatio, toHex, toRgb } from './colorMath';
import type { ContrastLevel, Rgb } from './colorMath';
import { useRootClassSnapshot } from './useRootClassSnapshot';

/**
 * Die neun Plankopf-Tokens. Nur Name + Rolle stehen hier — die Werte liest die
 * Story zur Laufzeit aus `globals.css` (über die berechnete Hintergrundfarbe
 * eines Swatches), damit es keine zweite Hex-Liste gibt, die driften kann.
 */
const TOKENS = [
  { name: 'paper', role: 'Seitengrund' },
  { name: 'sheet', role: 'Fläche: Karten, Kopfzeile' },
  { name: 'ink', role: 'Text, Überschriften' },
  { name: 'slate', role: 'Sekundärtext, Metadaten' },
  { name: 'sea', role: 'Akzent, Links, Fokus-Ring' },
  { name: 'sea-wash', role: 'Getönte Fläche (aktiv, Hover)' },
  { name: 'signal', role: 'Fehler, Warnung — sparsam' },
  { name: 'line', role: 'Haarlinie (dekorativ)' },
  { name: 'line-2', role: 'Betonte Linie, Nicht-Text-Kontrast' },
] as const;

type TokenName = (typeof TOKENS)[number]['name'];

/**
 * Tailwind v4 erzeugt nur Klassen, die als vollständiges Literal im Quelltext
 * stehen — deshalb die Map statt `bg-${name}`.
 */
const SWATCH_CLASS: Record<TokenName, string> = {
  paper: 'bg-paper',
  sheet: 'bg-sheet',
  ink: 'bg-ink',
  slate: 'bg-slate',
  sea: 'bg-sea',
  'sea-wash': 'bg-sea-wash',
  signal: 'bg-signal',
  line: 'bg-line',
  'line-2': 'bg-line-2',
};

const LEVEL_ICON: Record<ContrastLevel, string> = {
  AAA: '✓✓',
  AA: '✓',
  'AA groß': '!',
  Fail: '✕',
};

/** Badge: Icon UND Text, nie nur Farbe. Fail bekommt zusätzlich einen gestrichelten Rahmen. */
function ContrastBadge({ ratio }: { ratio: number }) {
  const level = contrastLevel(ratio);
  return (
    <span
      className={`inline-flex items-center gap-2 border px-2 py-0.5 font-mono text-sm text-foreground ${
        level === 'Fail' ? 'border-dashed border-line-2' : 'border-line-2'
      }`}
    >
      <span aria-hidden="true">{LEVEL_ICON[level]}</span>
      <span>
        {ratio.toFixed(2)}:1 · {level}
      </span>
    </span>
  );
}

/** Berechnete Swatch-Farben als ein String (primitiver Snapshot). */
function readSwatches(container: HTMLDivElement): string {
  return TOKENS.map(({ name }) => {
    const swatch = container.querySelector<HTMLElement>(`[data-token="${name}"]`);
    return swatch ? getComputedStyle(swatch).backgroundColor : '';
  }).join('|');
}

function ColorTokens() {
  const [containerRef, snapshot] = useRootClassSnapshot(readSwatches);
  const measured = snapshot.split('|');
  const values = new Map<TokenName, Rgb | null>(
    TOKENS.map(({ name }, index) => [name, measured[index] ? toRgb(measured[index]) : null]),
  );
  const paper = values.get('paper') ?? null;
  const sheet = values.get('sheet') ?? null;

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      <table className="w-full border-collapse text-left text-base">
        <caption className="mono-label pb-3 text-left text-muted-foreground">
          Plankopf-Palette · Werte zur Laufzeit aus globals.css
        </caption>
        <thead>
          <tr className="border-b border-line-2">
            <th scope="col" className="py-2 pr-4 font-semibold">
              Swatch
            </th>
            <th scope="col" className="py-2 pr-4 font-semibold">
              Token
            </th>
            <th scope="col" className="py-2 pr-4 font-semibold">
              Rolle
            </th>
            <th scope="col" className="py-2 pr-4 font-semibold">
              Hex
            </th>
            <th scope="col" className="py-2 pr-4 font-semibold">
              Kontrast auf paper
            </th>
            <th scope="col" className="py-2 font-semibold">
              Kontrast auf sheet
            </th>
          </tr>
        </thead>
        <tbody>
          {TOKENS.map(({ name, role }) => {
            const value = values.get(name) ?? null;
            return (
              <tr key={name} className="border-b border-line">
                <td className="py-3 pr-4">
                  <span
                    data-token={name}
                    aria-hidden="true"
                    className={`block h-10 w-16 border border-line-2 ${SWATCH_CLASS[name]}`}
                  />
                </td>
                <td className="py-3 pr-4 font-mono text-sm">--color-{name}</td>
                <td className="py-3 pr-4">{role}</td>
                <td className="py-3 pr-4 font-mono text-sm">{value ? toHex(value) : '…'}</td>
                <td className="py-3 pr-4">
                  {value && paper ? <ContrastBadge ratio={contrastRatio(value, paper)} /> : '…'}
                </td>
                <td className="py-3">
                  {value && sheet ? <ContrastBadge ratio={contrastRatio(value, sheet)} /> : '…'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-sm text-muted-foreground">
        Schwellen (WCAG 2.x): AAA ≥ 7:1, AA ≥ 4.5:1 für Fließtext; AA groß ≥ 3:1 für großen Text und
        Nicht-Text (Linien, Fokus-Ring). Flächen-Tokens gegen sich selbst ergeben 1:1 und sind kein
        Fehler.
      </p>
    </div>
  );
}

const meta = {
  title: 'Foundations/Colors',
  component: ColorTokens,
  tags: ['autodocs'],
  parameters: {
    appShell: { maxWidth: '6xl' },
    docs: {
      description: {
        component: [
          'Arbeitsablauf der Werkbank:',
          '',
          '1. Token in `src/app/globals.css` ändern (Tag in `:root`/`.light`, Nachtausgabe in `.dark`).',
          '2. `Foundations` prüfen: Farben und Kontraste hier, Typografie, Fokus — in Tag und Nachtausgabe.',
          '3. Die Block-Story unter `Blocks/` nachziehen, bis alle Zustände stimmen.',
          '4. Die Seite unter `Compositions/` gegenlesen: Abstände, Rhythmus, Übergänge zwischen Blöcken.',
          '5. a11y-Panel jeder berührten Story auf 0 Verstöße bringen, erst dann committen.',
        ].join('\n'),
      },
    },
  },
} satisfies Meta<typeof ColorTokens>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Alle neun Tokens im aktiven Theme (Toolbar: Tag / Nachtausgabe / System). */
export const Palette: Story = {};

/** Dieselbe Tabelle fest in der Nachtausgabe. */
export const PaletteNachtausgabe: Story = {
  name: 'Palette (Nachtausgabe)',
  globals: { theme: 'dark' },
};
