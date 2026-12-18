import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageComposition } from './PageComposition';
import { compositionLocale } from './compositionLocale';
import { contactPage, plankopfPageTitles } from '@/stories/fixtures/plankopf';

/**
 * `/contact`: Gesprächsthemen, „Nicht im Angebot“ und Kanäle (Fixture `contactPage`, nur Attrappen-Kontaktdaten), kein Formular.
 * Sprache, Theme, Schriftgröße und Motion kommen aus der Toolbar — keine
 * Sprach-Duplikate. Der CMS-Seitentitel steht als H1 darüber (`PageTitleHeader`),
 * wie auf der öffentlichen Seite ohne eigenen Einstiegsblock.
 */
const meta = {
  title: 'Compositions/Contact',
  component: PageComposition,
  tags: ['autodocs'],
  args: { variant: 'compact', blocks: contactPage.de },
  argTypes: {
    variant: { control: 'inline-radio', options: ['home', 'compact'] },
    locale: { table: { disable: true } },
    title: { table: { disable: true } },
    blocks: { control: false },
    copy: { control: false },
    projectListing: { control: false },
  },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de/contact' } },
    docs: {
      description: {
        component:
          'Unterseite `/contact` aus `topicMatrix` (ohne Link — die Seite ist selbst das Ziel) und `techSection` mit den Kanälen. Kontaktdaten sind Attrappen (`example.com`, `000`, Musteradresse).',
      },
    },
  },
  render: (args, { globals }) => {
    const locale = compositionLocale(globals);
    return (
      <PageComposition
        {...args}
        locale={locale}
        blocks={contactPage[locale]}
        title={plankopfPageTitles.contact[locale]}
      />
    );
  },
} satisfies Meta<typeof PageComposition>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Seite wie im Betrieb (`variant` `compact`). */
export const Default: Story = {};
