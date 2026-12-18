import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PlanHeroBlock } from './PlanHeroBlock';
import { mockCopy } from '@/stories/mockTranslations';
import { planHeroNoPortrait, planHeroWithPortrait } from '@/stories/fixtures/plankopf';

/**
 * Plankopf-Einstieg (`/de`, `/en`): Rollenzeile, Headline, Subline, CTAs,
 * Verfügbarkeit, Plankopf und Schicht-Index mit Anfrage-Linie oberhalb der
 * Falz; darunter das Übergangsband, optional mit Porträt.
 *
 * Oberhalb der Falz ist mit und ohne Porträt alles identisch — das Foto öffnet
 * nur das Band. Tag/Nachtausgabe, Sprache, `large-font` und Motion kommen aus
 * der Toolbar.
 */
const meta = {
  title: 'Blocks/PlanHero',
  component: PlanHeroBlock,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Einstieg des Plankopf-Redesigns. Der Schicht-Index existiert genau einmal (rechts oberhalb der Falz) und ist echte Navigation in die Systemkarte (`/{locale}/architecture#layer-<key>`). Die Anfrage-Linie (`signal`) zeichnet sich einmalig über `stroke-dashoffset` (`--motion-draw`), nur unter `html.motion-assets`; ohne Motion steht sie statisch und voll sichtbar. Ohne `portrait.image` wird kein Bild-Element gerendert.',
      },
    },
  },
  args: { block: planHeroNoPortrait.de, locale: 'de', copy: mockCopy.de.planHero },
  argTypes: {
    block: { control: false },
    copy: { control: false },
  },
} satisfies Meta<typeof PlanHeroBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Launch-Zustand: kein Foto. Band = Text in Spalte 1–7. */
export const OhneFoto: Story = { name: 'Ohne Foto' };

/** Später-Zustand: Porträt (4:5) öffnet das Band, Text rückt nach 7–12. */
export const MitPortrait: Story = {
  name: 'Mit Portrait',
  args: { block: planHeroWithPortrait.de },
};

/** Deutsch (Locale-Global `de`). */
export const De: Story = {
  globals: { locale: 'de' },
  args: { block: planHeroNoPortrait.de, locale: 'de', copy: mockCopy.de.planHero },
};

/** Englisch (Locale-Global `en`, EN-Fixture und EN-Copy). */
export const En: Story = {
  globals: { locale: 'en' },
  args: { block: planHeroWithPortrait.en, locale: 'en', copy: mockCopy.en.planHero },
};

/** Lange Texte: Umbruch statt Überlauf, Plankopf-Werte brechen in der Zelle. */
export const LongContent: Story = {
  args: {
    block: {
      ...planHeroWithPortrait.de,
      id: 'ph-long-de',
      roleLine:
        'Specialist FullStack TypeScript · Teammanagerin · Plattform-Architektur und Engineering-Enablement',
      heading:
        'Gute Architektur merkt man im dritten Jahr, und gute Teamarbeit merkt man daran, dass niemand sie erwähnen muss.',
      subline: `${planHeroNoPortrait.de.subline} ${planHeroNoPortrait.de.subline}`,
      primaryLabel: 'Zur Systemkarte mit allen vier Schichten und ihren Belegen',
      secondaryLabel: 'Worüber wir reden können, und worüber lieber nicht',
      planHeader: [
        { id: 'ph-long-1', label: 'Aktuell bei', value: 'valantic DXA' },
        {
          id: 'ph-long-2',
          label: 'Stack',
          value: 'TypeScript · Next.js · Payload · PostgreSQL · Tailwind CSS · Storybook · Vitest',
        },
        { id: 'ph-long-3', label: 'Erfahrung', value: 'rund 10 Jahre' },
        { id: 'ph-long-4', label: 'Basis', value: 'vor den Toren Hamburgs' },
      ],
    },
  },
};

/** `large-font` über das Toolbar-Global (Root 18 px), kein eigenes Markup. */
export const LargeFont: Story = {
  globals: { fontSize: 'large' },
  args: { block: planHeroWithPortrait.de },
};
