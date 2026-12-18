import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ScrollProgressBar } from './ScrollProgressBar';

const meta = {
  title: 'UI/ScrollProgressBar',
  component: ScrollProgressBar,
  tags: ['autodocs'],
  parameters: {
    appShell: { maxWidth: '4xl' },
    docs: {
      description: {
        component:
          'Rendert seit dem Plankopf-Redesign nichts mehr: kein dekorativer Scroll-Indikator, kein Scroll-Listener. Der Export bleibt bis Gate 4 bestehen, damit der Header unverändert kompiliert.',
      },
    },
  },
} satisfies Meta<typeof ScrollProgressBar>;

export default meta;

export const Default: StoryObj = {
  name: 'Rendert nichts',
  render: () => (
    <div className="relative border border-border bg-surface px-4 py-5">
      <ScrollProgressBar />
      <span className="mono-label text-muted-foreground">
        Kein Balken: die Komponente gibt null zurück.
      </span>
    </div>
  ),
};
