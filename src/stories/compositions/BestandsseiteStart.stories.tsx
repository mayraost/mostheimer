import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageComposition } from './PageComposition';
import {
  bentoGridFull,
  callToActionPrimary,
  heroHome,
  skillsetDefault,
  statusBlockDefault,
} from '@/stories/fixtures/blocksA';

/**
 * Erste Komposition: die heutige Startseite aus den vorhandenen Block-Fixtures
 * (dieselben Objekte wie in `Blocks/*`). Sie beweist die Pipeline
 * Fixture → `PreviewBlockRenderer` → ganze Seite; die Plankopf-Seiten folgen in
 * Gate 2 (siehe Kommentar in `PageComposition.tsx`).
 */
/**
 * Bento ohne die Testfall-Kachel `bento-5` („Ohne Icon … KEINEN Rahmen“): die
 * gehört in `Blocks/BentoGrid`, nicht in eine Seite. Abgeleitet statt kopiert —
 * die Fixture bleibt die eine Quelle (und passt so zur Überschrift „Vier Säulen“).
 */
const bentoForPage = {
  ...bentoGridFull,
  items: (bentoGridFull.items ?? []).filter((item) => item.id !== 'bento-5'),
};

const meta = {
  title: 'Compositions/Bestandsseite Start',
  component: PageComposition,
  tags: ['autodocs'],
  args: {
    variant: 'home',
    blocks: [heroHome, statusBlockDefault, bentoForPage, skillsetDefault, callToActionPrimary],
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['home', 'compact'] },
    locale: { control: 'inline-radio', options: ['de', 'en'] },
    blocks: { control: false },
    copy: { control: false },
    projectListing: { control: false },
  },
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/de' } },
    docs: {
      description: {
        component:
          'Bestandsseite „Start“ aus Hero, Status, Bento-Grid, Skillset und Call-to-Action. Werkbank für Abstände und Übergänge zwischen Blöcken; `variant` schaltet den Hero zwischen `home` und `compact`.',
      },
    },
  },
} satisfies Meta<typeof PageComposition>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Startseite wie heute (Hero `home`). */
export const Start: Story = {};

/** Gleiche Blöcke als Unterseite (Hero `compact`). */
export const AlsUnterseite: Story = { name: 'Als Unterseite', args: { variant: 'compact' } };
