import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ReactNode } from 'react';
import { useRootClassSnapshot } from './useRootClassSnapshot';

/**
 * Typo-Skala mit den Klassen, die die Blöcke heute tatsächlich nutzen (Hero-H1,
 * Sektions-H2, Karten-H3/H4, `mono-label` aus `globals.css`). Keine erfundenen
 * Größen: wer die Skala ändert, ändert sie hier UND in den Blöcken.
 * Die Pixelwerte misst die Story zur Laufzeit — mit `large-font` (Toolbar
 * „Schrift“) wachsen alle rem-basierten Stufen mit.
 */
const SCALE = [
  {
    step: 'H1',
    family: 'Schibsted Grotesk · Display',
    className: 'font-heading text-4xl font-bold tracking-[-0.03em] lg:text-5xl',
    as: 'h1',
  },
  {
    step: 'H2',
    family: 'Schibsted Grotesk · Display',
    className: 'font-heading text-2xl font-bold tracking-[-0.02em] lg:text-3xl',
    as: 'h2',
  },
  {
    step: 'H3',
    family: 'Schibsted Grotesk · Display',
    className: 'font-heading text-lg font-semibold tracking-tight',
    as: 'h3',
  },
  {
    step: 'H4',
    family: 'Schibsted Grotesk · Display',
    className: 'font-heading text-base font-semibold tracking-tight',
    as: 'h4',
  },
  {
    step: 'Lead',
    family: 'Atkinson Hyperlegible Next · Text',
    className: 'font-body text-lg text-muted-foreground',
    as: 'p',
  },
  {
    step: 'Body (Basis)',
    family: 'Atkinson Hyperlegible Next · Text',
    className: 'font-body',
    as: 'p',
  },
  {
    step: 'Body',
    family: 'Atkinson Hyperlegible Next · Text',
    className: 'font-body text-base',
    as: 'p',
  },
  {
    step: 'Small',
    family: 'Atkinson Hyperlegible Next · Text',
    className: 'font-body text-sm',
    as: 'p',
  },
  {
    step: 'Mono-Label',
    family: 'Atkinson Hyperlegible Mono · Daten',
    className: 'mono-label',
    as: 'p',
  },
] as const;

const SAMPLES = {
  de: 'Schichten, Grenzen und Entscheidungen: Architektur, die im Betrieb trägt.',
  en: 'Layers, boundaries and decisions: architecture that holds up in production.',
} as const;

type Locale = keyof typeof SAMPLES;

/** Gemessene Schriftgröße / Zeilenhöhe in px (reagiert auf `large-font`). */
function readMetrics(container: HTMLDivElement): string {
  const sample = container.querySelector<HTMLElement>('[data-sample]');
  if (!sample) return '';
  const style = getComputedStyle(sample);
  return `${Math.round(parseFloat(style.fontSize))} / ${Math.round(parseFloat(style.lineHeight))} px`;
}

function ScaleRow({
  step,
  family,
  className,
  as,
  children,
}: {
  step: string;
  family: string;
  className: string;
  as: 'h1' | 'h2' | 'h3' | 'h4' | 'p';
  children: ReactNode;
}) {
  const [ref, metrics] = useRootClassSnapshot(readMetrics);
  const Tag = as;
  return (
    <div className="grid gap-2 border-b border-line py-5 md:grid-cols-[14rem_1fr] md:gap-6">
      <dl className="flex flex-col gap-1 text-sm text-muted-foreground">
        <div>
          <dt className="sr-only">Stufe</dt>
          <dd className="font-semibold text-foreground">{step}</dd>
        </div>
        <div>
          <dt className="sr-only">Schrift</dt>
          <dd>{family}</dd>
        </div>
        <div>
          <dt className="sr-only">Größe / Zeilenhöhe</dt>
          <dd className="font-mono">{metrics || '…'}</dd>
        </div>
      </dl>
      <div ref={ref} className="flex flex-col gap-1">
        <Tag data-sample className={`text-foreground ${className}`}>
          {children}
        </Tag>
        <code className="font-mono text-sm text-muted-foreground">{className}</code>
      </div>
    </div>
  );
}

function TypeScale({ locale }: { locale: Locale }) {
  return (
    <div lang={locale} className="flex flex-col">
      {SCALE.map((row) => (
        <ScaleRow key={row.step} {...row}>
          {SAMPLES[locale]}
        </ScaleRow>
      ))}
    </div>
  );
}

const meta = {
  title: 'Foundations/Typography',
  component: TypeScale,
  tags: ['autodocs'],
  args: { locale: 'de' },
  argTypes: { locale: { control: 'inline-radio', options: ['de', 'en'] } },
  parameters: {
    appShell: { maxWidth: '6xl' },
    docs: {
      description: {
        component:
          'Drei Familien: Schibsted Grotesk (Display, Überschriften), Atkinson Hyperlegible Next (Text; `body` erbt 1.125rem = 18 px, Blöcke setzen meist `text-base` = 16 px), Atkinson Hyperlegible Mono (Daten, Labels). `html.large-font` (Toolbar „Schrift“) hebt die rem-Basis von 16 auf 18 px; die gemessenen Werte je Stufe zeigen das Ergebnis. Die Überschriften-Stufen sind echte `h1`–`h4`, deshalb steht diese Story nicht im Fließtext anderer Seiten.',
      },
    },
  },
} satisfies Meta<typeof TypeScale>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Skala mit deutschem Beispielsatz. */
export const Deutsch: Story = { args: { locale: 'de' } };

/** Dieselbe Skala mit englischem Beispielsatz. */
export const English: Story = { args: { locale: 'en' } };

/** `large-font` fest eingeschaltet: alle rem-Stufen wachsen um den Faktor 1.125. */
export const LargeFont: Story = {
  name: 'Deutsch (large-font)',
  args: { locale: 'de' },
  globals: { fontSize: 'large' },
};
