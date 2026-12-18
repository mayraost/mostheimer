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
  { name: 'paper', role: 'Seitengrund', kind: 'surface' },
  { name: 'sheet', role: 'Fläche: Karten, Kopfzeile', kind: 'surface' },
  { name: 'ink', role: 'Text, Überschriften', kind: 'text' },
  { name: 'slate', role: 'Sekundärtext, Metadaten', kind: 'text' },
  { name: 'sea', role: 'Akzent, Links, Fokus-Ring', kind: 'text' },
  { name: 'sea-wash', role: 'Getönte Fläche (aktiv, Hover)', kind: 'surface' },
  { name: 'signal', role: 'Anfrage-Linie, Aktiv-Zustand, Fehler — sonst nirgends', kind: 'text' },
  { name: 'line', role: 'Haarlinie (dekorativ)', kind: 'decor' },
  { name: 'line-2', role: 'Betonte Linie, Nicht-Text-Kontrast', kind: 'nontext' },
] as const;

/**
 * Wofür ein Kontrastwert zählt:
 * - `text`: Text/Interaktion → AAA/AA/AA groß/Fail.
 * - `nontext`: trägt Information als Linie (Eingabefeld) → Wert zählt (≥ 3:1).
 * - `surface`/`decor`: Fläche bzw. reine Deko-Linie → kein Kontrastanspruch,
 *   neutrales „Fläche“/„Deko“ statt eines irreführenden Fail.
 */
type TokenKind = (typeof TOKENS)[number]['kind'];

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

/** Neutraler Platz für Paarungen ohne Kontrastanspruch (Icon + Text, kein Farbsignal). */
function NeutralBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 px-2 py-0.5 font-mono text-sm text-muted-foreground">
      <span aria-hidden="true">–</span>
      <span>{label}</span>
    </span>
  );
}

/** Wert ließ sich nicht auflösen (ungültig oder transparent): nie eine erfundene Farbe zeigen. */
function Unresolved() {
  return (
    <span className="inline-flex items-center gap-2 border border-dashed border-line-2 px-2 py-0.5 font-mono text-sm text-foreground">
      <span aria-hidden="true">⚠</span>
      <span>nicht auflösbar</span>
    </span>
  );
}

function ContrastCell({
  kind,
  value,
  base,
  pending,
}: {
  kind: TokenKind;
  value: Rgb | null;
  base: Rgb | null;
  pending: boolean;
}) {
  if (pending) return <>…</>;
  if (kind === 'surface') return <NeutralBadge label="Fläche" />;
  if (kind === 'decor') return <NeutralBadge label="Deko" />;
  if (!value || !base) return <Unresolved />;
  return <ContrastBadge ratio={contrastRatio(value, base)} />;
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
  // Leerer Snapshot = erster Render vor dem Messen; danach heißt `null` „nicht auflösbar“.
  const pending = snapshot === '';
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
          {TOKENS.map(({ name, role, kind }) => {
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
                <td className="py-3 pr-4 font-mono text-sm">
                  {pending ? '…' : value ? toHex(value) : <Unresolved />}
                </td>
                <td className="py-3 pr-4">
                  <ContrastCell kind={kind} value={value} base={paper} pending={pending} />
                </td>
                <td className="py-3">
                  <ContrastCell kind={kind} value={value} base={sheet} pending={pending} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-sm text-muted-foreground">
        Schwellen (WCAG 2.x): AAA ≥ 7:1, AA ≥ 4.5:1 für Fließtext; AA groß ≥ 3:1 für großen Text und
        Nicht-Text (line-2, Fokus-Ring). Flächen (paper, sheet, sea-wash) und die Deko-Linie (line)
        haben keinen Kontrastanspruch und stehen als „Fläche“/„Deko“. „Nicht auflösbar“ heißt: Token
        fehlt oder ist transparent.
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
