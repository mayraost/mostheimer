import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BeyondWorkBlock } from './BeyondWorkBlock';
import { mockCopy } from '@/stories/mockTranslations';
import { beyondWorkBlock } from '@/stories/fixtures/plankopf';

/**
 * Jenseits der Arbeit: generisches Ablaufschema im Planwerk plus Prinzipien.
 * Tag/Nachtausgabe, Sprache und `large-font` kommen aus der Toolbar.
 */
const meta = {
  title: 'Blocks/BeyondWork',
  component: BeyondWorkBlock,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Auslöser → Bedingung → Aktion, darunter der gestrichelte Rückfall. Semantisch eine geordnete Liste (`aria-label` = `flowLabel`), Text als HTML; Verbindungslinien und das eine Passkreuz am ersten Kasten sind `aria-hidden`. Desktop links→rechts, mobil untereinander. Kein `signal`, keine Animation, kein Client-JS.',
      },
    },
  },
  args: { block: beyondWorkBlock.de, locale: 'de', copy: mockCopy.de.beyondWork },
  argTypes: {
    block: { control: false },
    copy: { control: false },
  },
} satisfies Meta<typeof BeyondWorkBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Schema, drei Prinzipien, Schlusszeile. */
export const Default: Story = {};

/** Nur Schema und Schlusszeile, keine Prinzipien-Liste. */
export const OhnePrinzipien: Story = {
  args: { block: { ...beyondWorkBlock.de, principles: [] } },
};

/** Deutsch (Locale-Global `de`). */
export const De: Story = {
  globals: { locale: 'de' },
};

/** Englisch (Locale-Global `en`, EN-Fixture und EN-Copy). */
export const En: Story = {
  globals: { locale: 'en' },
  args: { block: beyondWorkBlock.en, locale: 'en', copy: mockCopy.en.beyondWork },
};

/** `large-font` über das Toolbar-Global (Root 18 px), kein eigenes Markup. */
export const LargeFont: Story = {
  globals: { fontSize: 'large' },
};
