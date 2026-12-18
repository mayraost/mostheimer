import type { Meta, StoryObj } from '@storybook/nextjs-vite';

/**
 * Raster der Plankopf-Seiten: 12 Spalten, max. 1280 px Inhaltsbreite,
 * 24 px Gutter (`gap-6`), Haarlinien statt Schatten, Radius 0.
 *
 * Das Overlay liegt OBENAUF (halbtransparent, `pointer-events: none`), damit
 * es auch über den deckenden Karten sichtbar bleibt.
 */
const COLUMNS = Array.from({ length: 12 }, (_, index) => index + 1);

function GridOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 grid grid-cols-12 gap-6"
    >
      {COLUMNS.map((column) => (
        <div
          key={column}
          className="flex items-start justify-center border-x border-sea/50 bg-sea/15 pt-1"
        >
          <span className="font-mono text-xs text-slate">{column}</span>
        </div>
      ))}
    </div>
  );
}

function LayoutGrid({ showGrid }: { showGrid: boolean }) {
  return (
    <div className="flex flex-col gap-10">
      <section className="relative mx-auto w-full max-w-[1280px]">
        {showGrid ? <GridOverlay /> : null}
        <div className="relative grid grid-cols-12 gap-6 py-8">
          <div className="col-span-12 border border-line bg-sheet p-6 md:col-span-8">
            <p className="mono-label text-muted-foreground">8 / 12 Spalten</p>
            <p className="mt-2 text-base text-foreground">
              Inhaltsspalte. Der Rahmen ist eine 1-px-Haarlinie in <code>line</code>, die Ecken
              bleiben eckig.
            </p>
          </div>
          <div className="col-span-12 border border-line bg-sheet p-6 md:col-span-4">
            <p className="mono-label text-muted-foreground">4 / 12 Spalten</p>
            <p className="mt-2 text-base text-foreground">Randspalte für Metadaten.</p>
          </div>
          <div className="col-span-12 border border-line bg-sheet p-6 md:col-span-6">
            <p className="mono-label text-muted-foreground">6 / 12</p>
          </div>
          <div className="col-span-12 border border-line bg-sheet p-6 md:col-span-6">
            <p className="mono-label text-muted-foreground">6 / 12</p>
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-[1280px] flex-col gap-4">
        <h2 className="font-heading text-lg font-semibold text-foreground">Linien</h2>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <span className="w-40 font-mono text-sm text-muted-foreground">line · 1 px</span>
            <hr className="flex-1 border-0 border-t border-line" />
          </div>
          <div className="flex items-center gap-4">
            <span className="w-40 font-mono text-sm text-muted-foreground">line-2 · 1 px</span>
            <hr className="flex-1 border-0 border-t border-line-2" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          <code>line</code> trennt dekorativ und muss keinen Kontrast halten. Wo eine Linie
          Information trägt (Eingabefeld, aktive Grenze), gilt <code>line-2</code> mit mindestens
          3:1.
        </p>
      </section>

      <section className="mx-auto flex w-full max-w-[1280px] flex-col gap-4">
        <h2 className="font-heading text-lg font-semibold text-foreground">Radius</h2>
        <div className="flex flex-wrap gap-6">
          <div className="flex h-24 w-52 items-center justify-center border border-line-2 bg-sheet">
            <span className="font-mono text-sm text-foreground">sheet · radius 0</span>
          </div>
          <div className="flex h-24 w-52 items-center justify-center border border-line-2 bg-sea-wash">
            <span className="font-mono text-sm text-foreground">sea-wash · radius 0</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Keine Rundungen, auch nicht am Fokus-Ring. Tiefe entsteht aus Fläche (paper → sheet →
          sea-wash) und Linie, nicht aus Schatten.
        </p>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Layout',
  component: LayoutGrid,
  tags: ['autodocs'],
  args: { showGrid: true },
  argTypes: { showGrid: { control: 'boolean', name: '12-Spalten-Overlay' } },
  parameters: {
    docs: {
      description: {
        component:
          '12-Spalten-Raster, maximal 1280 px breit, 24 px Gutter. Das Overlay liegt halbtransparent über dem Inhalt und lässt sich über das Control abschalten.',
      },
    },
  },
} satisfies Meta<typeof LayoutGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Raster sichtbar. */
export const MitRaster: Story = { name: 'Mit Raster', args: { showGrid: true } };

/** Nur Inhalt, ohne Overlay. */
export const OhneRaster: Story = { name: 'Ohne Raster', args: { showGrid: false } };
