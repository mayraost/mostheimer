import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TopicMatrixBlock } from './TopicMatrixBlock';
import { mockCopy } from '@/stories/mockTranslations';
import { topicMatrixBlock, topicMatrixContactBlock } from '@/stories/fixtures/plankopf';

/**
 * Gesprächs- und Nicht-Themen: zwei Listen, mobil gestapelt. Tag/Nachtausgabe,
 * Sprache und `large-font` kommen aus der Toolbar.
 */
const meta = {
  title: 'Blocks/TopicMatrix',
  component: TopicMatrixBlock,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Zwei semantische Listen unter je einer Überschrift. „Nicht im Angebot“ ist nicht nur über Farbe erkennbar: eigene Überschrift, durchgestrichenes Kästchen je Eintrag, gestrichelte Trennlinien. Der sekundäre Link erscheint nur bei Label UND sicherem Link. Kein Client-JS.',
      },
    },
  },
  args: { block: topicMatrixBlock.de, locale: 'de', copy: mockCopy.de.topicMatrix },
  argTypes: {
    block: { control: false },
    copy: { control: false },
  },
} satisfies Meta<typeof TopicMatrixBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Mit Link zum Austausch (Startseite). */
export const Default: Story = {};

/** Ohne Link: die Kontaktseite ist selbst das Ziel. */
export const OhneCta: Story = {
  args: { block: topicMatrixContactBlock.de },
};

/** Deutsch (Locale-Global `de`). */
export const De: Story = {
  globals: { locale: 'de' },
};

/** Englisch (Locale-Global `en`, EN-Fixture und EN-Copy). */
export const En: Story = {
  globals: { locale: 'en' },
  args: { block: topicMatrixBlock.en, locale: 'en', copy: mockCopy.en.topicMatrix },
};

/** `large-font` über das Toolbar-Global (Root 18 px), kein eigenes Markup. */
export const LargeFont: Story = {
  globals: { fontSize: 'large' },
};
