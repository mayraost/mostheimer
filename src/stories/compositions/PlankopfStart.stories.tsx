import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageComposition } from './PageComposition';
import { compositionLocale } from './compositionLocale';
import { plankopfStartPage, plankopfStartPageWithPortrait } from '@/stories/fixtures/plankopf';

/**
 * Startseite `/de`, `/en` aus den Plankopf-Blöcken: Einstieg, Systemkarte,
 * Abwägungen, Jenseits der Arbeit, Gesprächsthemen. Sprache, Theme,
 * Schriftgröße und Motion kommen aus der Toolbar — keine Sprach-Duplikate.
 */
const meta = {
  title: 'Compositions/Plankopf Start',
  component: PageComposition,
  tags: ['autodocs'],
  args: { variant: 'home', blocks: plankopfStartPage.de },
  argTypes: {
    variant: { control: 'inline-radio', options: ['home', 'compact'] },
    locale: { table: { disable: true } },
    title: { table: { disable: true } },
    blocks: { control: false },
    copy: { control: false },
    projectListing: { control: false },
  },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de' } },
    docs: {
      description: {
        component:
          'Startseite aus `planHero`, `systemMap`, `tradeOffs`, `beyondWork` und `topicMatrix` (Fixture `plankopfStartPage`). Die H1 trägt der Einstieg selbst, deshalb kein zusätzlicher Seitentitel. Mit und ohne Porträt ist oberhalb der Falz alles identisch; das Foto öffnet nur das Band.',
      },
    },
  },
  render: (args, { globals }) => {
    const locale = compositionLocale(globals);
    return <PageComposition {...args} locale={locale} blocks={plankopfStartPage[locale]} />;
  },
} satisfies Meta<typeof PageComposition>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Launch-Zustand: kein Foto, Band = Text in Spalte 1–7. */
export const OhnePortraet: Story = { name: 'Ohne Porträt' };

/** Später-Zustand: Porträt (4:5) öffnet das Band. */
export const MitPortraet: Story = {
  name: 'Mit Porträt',
  render: (args, { globals }) => {
    const locale = compositionLocale(globals);
    return (
      <PageComposition {...args} locale={locale} blocks={plankopfStartPageWithPortrait[locale]} />
    );
  },
};
