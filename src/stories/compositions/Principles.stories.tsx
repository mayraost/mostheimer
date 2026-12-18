import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageComposition } from './PageComposition';
import { compositionLocale } from './compositionLocale';
import { principlesPage, plankopfPageTitles } from '@/stories/fixtures/plankopf';

/**
 * `/principles`: Abwägungen und Gesprächsthemen kurz (Fixture `principlesPage`).
 * Sprache, Theme, Schriftgröße und Motion kommen aus der Toolbar — keine
 * Sprach-Duplikate. Der CMS-Seitentitel steht als H1 darüber (`PageTitleHeader`),
 * wie auf der öffentlichen Seite ohne eigenen Einstiegsblock.
 */
const meta = {
  title: 'Compositions/Principles',
  component: PageComposition,
  tags: ['autodocs'],
  args: { variant: 'compact', blocks: principlesPage.de },
  argTypes: {
    variant: { control: 'inline-radio', options: ['home', 'compact'] },
    locale: { table: { disable: true } },
    title: { table: { disable: true } },
    blocks: { control: false },
    copy: { control: false },
    projectListing: { control: false },
  },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/principles' } },
    docs: {
      description: {
        component:
          'Unterseite `/principles` aus `tradeOffs` und der Kurzfassung von `topicMatrix`.',
      },
    },
  },
  render: (args, { globals }) => {
    const locale = compositionLocale(globals);
    return (
      <PageComposition
        {...args}
        locale={locale}
        blocks={principlesPage[locale]}
        title={plankopfPageTitles.principles[locale]}
      />
    );
  },
} satisfies Meta<typeof PageComposition>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Seite wie im Betrieb (`variant` `compact`). */
export const Default: Story = {};
