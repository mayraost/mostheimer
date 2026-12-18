import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { TradeOffsBlock } from './TradeOffsBlock';
import { mockCopy } from '@/stories/mockTranslations';
import { tradeOffsBlock } from '@/stories/fixtures/plankopf';

/**
 * Abwägungen: Wortpaar mit Maßlinie, je Ebene Haltung und „was mich umstimmt“.
 * Tag/Nachtausgabe, Sprache und `large-font` kommen aus der Toolbar.
 */
const meta = {
  title: 'Blocks/TradeOffs',
  component: TradeOffsBlock,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Ein Schalter („Im Code / Im Team“) für alle Paare, als WAI-ARIA-Radiogruppe: ein Tab-Stopp, Pfeiltasten und `Home`/`End` bewegen Fokus und Auswahl. Aktiv = `aria-checked` + 2-px-Tinte-Linie. Beide Ebenen eines Paars liegen in derselben Grid-Zelle (Wechsel ohne CLS). Ohne JavaScript stehen beide Ebenen untereinander, der Schalter ist ausgeblendet.',
      },
    },
  },
  args: { block: tradeOffsBlock.de, locale: 'de', copy: mockCopy.de.tradeOffs },
  argTypes: {
    block: { control: false },
    copy: { control: false },
  },
} satisfies Meta<typeof TradeOffsBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Drei Paare, Ebene „Im Code“; Schalter per Tastatur als `play`-Test. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const radios = canvas.getAllByRole('radio');
    const checked = () => radios.map((radio) => radio.getAttribute('aria-checked'));
    const visible = () =>
      [...canvasElement.querySelectorAll<HTMLElement>('[data-to-level]')]
        .filter((level) => getComputedStyle(level).visibility === 'visible')
        .map((level) => level.dataset.toLevel);

    await userEvent.click(radios[0]);
    await expect(checked()).toEqual(['true', 'false']);
    await expect(new Set(visible())).toEqual(new Set(['code']));

    await userEvent.keyboard('{ArrowRight}');
    await expect(radios[1]).toHaveFocus();
    await expect(checked()).toEqual(['false', 'true']);
    await expect(new Set(visible())).toEqual(new Set(['team']));

    await userEvent.keyboard('{ArrowLeft}');
    await expect(radios[0]).toHaveFocus();
    await expect(checked()).toEqual(['true', 'false']);
    await expect(radios.map((radio) => radio.tabIndex)).toEqual([0, -1]);
  },
};

/** Nur ein Paar: der Schalter bleibt blockweit, ohne Liste wirkt nichts verloren. */
export const NurEinPaar: Story = {
  args: {
    block: {
      ...tradeOffsBlock.de,
      id: 'to-de-single',
      pairs: (tradeOffsBlock.de.pairs ?? []).slice(0, 1),
    },
  },
};

/** Deutsch (Locale-Global `de`). */
export const De: Story = {
  globals: { locale: 'de' },
};

/** Englisch (Locale-Global `en`, EN-Fixture und EN-Copy). */
export const En: Story = {
  globals: { locale: 'en' },
  args: { block: tradeOffsBlock.en, locale: 'en', copy: mockCopy.en.tradeOffs },
};

/** `large-font` über das Toolbar-Global (Root 18 px), kein eigenes Markup. */
export const LargeFont: Story = {
  globals: { fontSize: 'large' },
};
