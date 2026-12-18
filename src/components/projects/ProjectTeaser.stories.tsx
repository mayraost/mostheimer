import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ProjectTeaser, TEASER_IMAGE_SIZES } from './ProjectTeaser';
import { compositionLocale } from '@/stories/compositions/compositionLocale';
import { mockCopy } from '@/stories/mockTranslations';
import { projectFull } from '@/stories/fixtures/features';
import { PLACEHOLDER_COVER } from '@/stories/fixtures/blocksB';

/**
 * Projekt-Teaser: das gezeichnete Planblatt, das Kachel und Detail-Hero statt
 * eines vorgerenderten Covers zeigen.
 *
 * Das Format (`compact` < 22rem, `tile`, `hero` ab 56rem) wählt eine
 * **Container Query** auf die Breite des Teasers — nicht der Viewport. Die
 * Stories zeigen das über unterschiedlich breite Wrapper (`containerWidth`),
 * ohne Viewport-Resize. Sprache und Theme kommen aus den Toolbar-Globals.
 */
type TeaserStoryArgs = ComponentProps<typeof ProjectTeaser> & {
  /** Breite des Wrappers in px — simuliert Kachel, Wide-Kachel, Hero. */
  containerWidth: number;
};

const meta = {
  title: 'Projects/ProjectTeaser',
  component: ProjectTeaser,
  tags: ['autodocs'],
  parameters: {
    appShell: { maxWidth: '6xl' },
    docs: {
      description: {
        component:
          'Im Browser gezeichneter Teaser (SVG-Linien + HTML-Labels + `next/image`-Plate) aus Projektdaten: Basisbild als Ausschnitt im Planfeld, Maßketten, Stückliste (Stack), Schriftfeld (Blatt, Benennung, Art, Maßstab) und Passkreuz. Ohne Basisbild setzt dieselbe Zeichnung den Titel typografisch ins Planfeld. Format, Dichte und Schriftgrößen folgen der **Containerbreite** (`@container/project-teaser`, `cqi`). Farben = Palette-Utilities, Labels = `blocks.projectTeaser.*`.',
      },
    },
  },
  args: {
    containerWidth: 360,
    id: projectFull.id,
    slug: projectFull.slug,
    title: projectFull.title,
    kindLabel: mockCopy.de.projectShowcase.kindLabels.product,
    stack: projectFull.stack,
    // Servierbares Storybook-Asset (die Media-Route fehlt im Canvas).
    image: PLACEHOLDER_COVER,
    locale: 'de',
    copy: mockCopy.de.projectShowcase.teaser,
    sizes: TEASER_IMAGE_SIZES.tile,
  },
  argTypes: {
    containerWidth: { control: { type: 'range', min: 200, max: 1280, step: 20 } },
    image: { control: false },
    copy: { control: false },
    stack: { control: 'object' },
    locale: { control: false },
    kindLabel: { control: false },
    sizes: { control: false },
  },
  render: ({ containerWidth, ...args }, { globals }) => {
    const locale = compositionLocale(globals);
    const copy = mockCopy[locale].projectShowcase;
    return (
      <div style={{ width: `${containerWidth}px`, maxWidth: '100%' }}>
        <ProjectTeaser
          {...args}
          locale={locale}
          copy={copy.teaser}
          kindLabel={copy.kindLabels.product}
        />
      </div>
    );
  },
} satisfies Meta<TeaserStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 240 px: Format `compact` — Planfeld über die volle Breite, Schriftfeld mit Blatt + Benennung. */
export const Compact240: Story = {
  name: 'Container 240 px (compact)',
  args: { containerWidth: 240 },
};

/** 360 px: knapp über 22rem (352 px) → Format `tile`, Typo am unteren Clamp-Rand. */
export const Tile360: Story = { name: 'Container 360 px (tile)', args: { containerWidth: 360 } };

/** 640 px: Format `tile` — Maßketten, Stückliste, vier Schriftfeld-Zellen. */
export const Tile640: Story = { name: 'Container 640 px (tile)', args: { containerWidth: 640 } };

/** 1000 px: Format `hero` (12:5) — wie der Detail-Hero. */
export const Hero1000: Story = {
  name: 'Container 1000 px (hero)',
  args: { containerWidth: 1000, sizes: TEASER_IMAGE_SIZES.hero, priority: true },
};

/** Ohne Basisbild: dieselbe Zeichnung setzt den Titel typografisch (schraffiertes Planfeld). */
export const WithoutImage: Story = {
  name: 'Ohne Bild',
  args: { image: null, id: 6, slug: 'yogaraum-ahrensburg', title: 'Yogaraum Ahrensburg' },
};

/** Ohne Bild im Hero-Format. */
export const WithoutImageHero: Story = {
  name: 'Ohne Bild (hero)',
  args: { image: null, containerWidth: 1000 },
};

/** Langer Titel + lange Stückliste: Headline max. drei Zeilen, Zellen schneiden ab. */
export const LongTitle: Story = {
  name: 'Langer Titel',
  args: {
    image: null,
    containerWidth: 640,
    title:
      'Ein Projekttitel, der deutlich länger ist als die Regel und deshalb im Planfeld gekürzt wird',
    stack: ['TypeScript', 'Next.js 16', 'Payload 4', 'Postgres 17', 'Cloudflare', 'Docker'],
  },
};

/** Deutsch (Toolbar-Global `locale: de`). */
export const De: Story = {
  name: 'Deutsch',
  globals: { locale: 'de' },
  args: { containerWidth: 640 },
};

/** Englisch (Toolbar-Global `locale: en`) — dieselben Daten, nur Copy + Locale-Code. */
export const En: Story = {
  name: 'Englisch',
  globals: { locale: 'en' },
  args: { containerWidth: 640 },
};
