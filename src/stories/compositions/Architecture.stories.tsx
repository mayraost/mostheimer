import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageComposition } from './PageComposition';
import { compositionLocale } from './compositionLocale';
import { architecturePage, plankopfPageTitles } from '@/stories/fixtures/plankopf';

/**
 * `/architecture`: die Systemkarte voll (Fixture `architecturePage`).
 * Sprache, Theme, Schriftgröße und Motion kommen aus der Toolbar — keine
 * Sprach-Duplikate. Der CMS-Seitentitel steht als H1 darüber (`PageTitleHeader`),
 * wie auf der öffentlichen Seite ohne eigenen Einstiegsblock.
 */
const meta = {
  title: 'Compositions/Architecture',
  component: PageComposition,
  tags: ['autodocs'],
  args: { variant: 'compact', blocks: architecturePage.de },
  argTypes: {
    variant: { control: 'inline-radio', options: ['home', 'compact'] },
    locale: { table: { disable: true } },
    title: { table: { disable: true } },
    blocks: { control: false },
    copy: { control: false },
    projectListing: { control: false },
  },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/architecture' } },
    docs: {
      description: {
        component:
          'Unterseite `/architecture` aus `systemMap`. Die Panel-IDs `layer-<key>` sind Deep-Link-Ziele des Schicht-Index der Startseite.',
      },
    },
  },
  render: (args, { globals }) => {
    const locale = compositionLocale(globals);
    return (
      <PageComposition
        {...args}
        locale={locale}
        blocks={architecturePage[locale]}
        title={plankopfPageTitles.architecture[locale]}
      />
    );
  },
} satisfies Meta<typeof PageComposition>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Seite wie im Betrieb (`variant` `compact`). */
export const Default: Story = {};
