import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageComposition } from './PageComposition';
import { compositionLocale } from './compositionLocale';
import { careerPage, plankopfPageTitles } from '@/stories/fixtures/plankopf';

/**
 * `/career`: Werdegang mit Referenzen (Fixture `careerPage`); genau ein Block trägt `#references`.
 * Sprache, Theme, Schriftgröße und Motion kommen aus der Toolbar — keine
 * Sprach-Duplikate. Der CMS-Seitentitel steht als H1 darüber (`PageTitleHeader`),
 * wie auf der öffentlichen Seite ohne eigenen Einstiegsblock.
 */
const meta = {
  title: 'Compositions/Career',
  component: PageComposition,
  tags: ['autodocs'],
  args: { variant: 'compact', blocks: careerPage.de },
  argTypes: {
    variant: { control: 'inline-radio', options: ['home', 'compact'] },
    locale: { table: { disable: true } },
    title: { table: { disable: true } },
    blocks: { control: false },
    copy: { control: false },
    projectListing: { control: false },
  },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/career' } },
    docs: {
      description: {
        component:
          'Unterseite `/career` aus `timeline` mit `references`. Der Referenzen-Abschnitt trägt `id="references"` (Ziel des 301 von `/case-studies`).',
      },
    },
  },
  render: (args, { globals }) => {
    const locale = compositionLocale(globals);
    return (
      <PageComposition
        {...args}
        locale={locale}
        blocks={careerPage[locale]}
        title={plankopfPageTitles.career[locale]}
      />
    );
  },
} satisfies Meta<typeof PageComposition>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Seite wie im Betrieb (`variant` `compact`). */
export const Default: Story = {};
