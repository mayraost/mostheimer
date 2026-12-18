import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { SystemMapBlock } from './SystemMapBlock';
import { mockCopy } from '@/stories/mockTranslations';
import { systemMapBlock } from '@/stories/fixtures/plankopf';

/**
 * Systemkarte (`/architecture`): vier Schichten als Tablist. Tag/Nachtausgabe,
 * Sprache und `large-font` kommen aus der Toolbar.
 */
const meta = {
  title: 'Blocks/SystemMap',
  component: SystemMapBlock,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Tablist nach WAI-ARIA (automatische Aktivierung): roving `tabindex`, Pfeiltasten, `Home`/`End`. Aktive Schicht = `aria-selected` + 2-px-Linie in `signal`. Alle Panels liegen in derselben Grid-Zelle (Höhe = höchstes Panel, Wechsel ohne CLS). Deep Link `#layer-<key>` und `hashchange` wählen die Schicht. Ohne JavaScript zeigt ein `<noscript>`-Style alle Schichten untereinander.',
      },
    },
  },
  args: { block: systemMapBlock.de, locale: 'de', copy: mockCopy.de.systemMap },
  argTypes: {
    block: { control: false },
    copy: { control: false },
  },
} satisfies Meta<typeof SystemMapBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Hash im Story-iframe zurücksetzen (sonst erbt die nächste Story die Schicht). */
function clearHash() {
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
}

/** Erste Schicht aktiv; Tastaturpfad als `play`-Test. */
export const Default: Story = {
  beforeEach: () => {
    clearHash();
    return clearHash;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvas.getAllByRole('tab');
    const selected = () => tabs.map((tab) => tab.getAttribute('aria-selected'));

    await userEvent.click(tabs[0]);
    await expect(selected()).toEqual(['true', 'false', 'false', 'false']);

    await userEvent.keyboard('{ArrowRight}');
    await expect(tabs[1]).toHaveFocus();
    await expect(selected()).toEqual(['false', 'true', 'false', 'false']);

    await userEvent.keyboard('{End}');
    await expect(tabs[3]).toHaveFocus();
    await expect(tabs[3]).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowDown}');
    await expect(tabs[0]).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    await expect(tabs[3]).toHaveFocus();

    await userEvent.keyboard('{Home}');
    await expect(tabs[0]).toHaveFocus();
    await expect(selected()).toEqual(['true', 'false', 'false', 'false']);
    await expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1, -1]);
  },
};

/** Aufruf mit `#layer-core`: Core ist nach dem Mount aktiv, ohne Layout-Sprung. */
export const DeepLink: Story = {
  beforeEach: () => {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}#layer-core`,
    );
    return clearHash;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvas.getAllByRole('tab');
    await expect(tabs[2]).toHaveAttribute('aria-selected', 'true');
    await expect(canvasElement.querySelector('#layer-core')).toBeVisible();
  },
};

/** Deutsch (Locale-Global `de`). */
export const De: Story = {
  globals: { locale: 'de' },
  beforeEach: () => {
    clearHash();
    return clearHash;
  },
};

/** Englisch (Locale-Global `en`, EN-Fixture und EN-Copy). */
export const En: Story = {
  globals: { locale: 'en' },
  args: { block: systemMapBlock.en, locale: 'en', copy: mockCopy.en.systemMap },
  beforeEach: () => {
    clearHash();
    return clearHash;
  },
};

const rows = systemMapBlock.de.layers ?? [];

/**
 * Lange Texte und drei Belege in einer Schicht: das höchste Panel bestimmt
 * die Höhe, kurze Panels darunter verschieben beim Wechsel nichts. Die Belege
 * wiederholen die belegten Sätze der Spec, nichts Neues.
 */
export const LongContent: Story = {
  args: {
    block: {
      ...systemMapBlock.de,
      id: 'sm-long-de',
      intro: `${systemMapBlock.de.intro} ${systemMapBlock.de.intro}`,
      layers: rows.map((row, index) =>
        index === 1
          ? {
              ...row,
              title: `${row.title} · Rendering · Routing · Fehlerseiten`,
              summary: `${row.summary} ${row.summary} ${row.summary}`,
              evidence: rows.flatMap((other) => other.evidence ?? []).slice(0, 3),
            }
          : row,
      ),
    },
  },
  beforeEach: () => {
    clearHash();
    return clearHash;
  },
};

/** `large-font` über das Toolbar-Global (Root 18 px), kein eigenes Markup. */
export const LargeFont: Story = {
  globals: { fontSize: 'large' },
  beforeEach: () => {
    clearHash();
    return clearHash;
  },
};
