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
 * ALT-DESIGN, entfällt mit Gate 4: die Startseite, wie sie heute auf Prod steht
 * (Hero, Status, Bento, Skillset, Call-to-Action). Sie bleibt als Vergleich,
 * solange diese Blöcke existieren und Prod-Inhalte sie noch nutzen — Gate 4
 * löscht die Blöcke und mit ihnen diese Story. Die neuen Seiten stehen unter
 * `Compositions/Plankopf Start`, `Architecture`, `Principles`, `Career`, `Contact`.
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
  title: 'Compositions/Bestandsseite Start (Alt)',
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
          '**Alt-Design, entfällt mit Gate 4.** Bestandsseite „Start“ aus Hero, Status, Bento-Grid, Skillset und Call-to-Action — so, wie Prod sie bis zum Plankopf-Launch zeigt. Nur als Vergleich; neue Seiten unter `Compositions/Plankopf Start` u. a. `variant` schaltet den Hero zwischen `home` und `compact`.',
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
