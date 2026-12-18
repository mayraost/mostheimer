import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TimelineBlock } from './TimelineBlock';
import { mockCopy } from '@/stories/mockTranslations';
import {
  timelineDefault,
  timelineEmptyPeriod,
  timelineMany,
  timelineSingle,
  timelineWithoutHeading,
} from '@/stories/fixtures/blocksB';
import { careerTimelineBlock, timelineReferenceMarkersBlock } from '@/stories/fixtures/plankopf';
import { PageComposition } from '@/stories/compositions/PageComposition';

/**
 * Werdegang als vertikale Rail: Mono-Zeitraum in eigener Spalte, pro Station
 * eine eigene Karte.
 *
 * Die Rail selbst (Basislinie + Fortschrittsbalken) kommt aus dem Client-Island
 * `TimelineRail`; der Block liefert nur die `<li>`-Stationen. Der Zähler-Chip
 * hängt am `heading` — ohne Heading gibt es keinen Chip.
 *
 * Darunter die Referenzen als Einzeiler (Name, Zeitraum, optional Satz und
 * Schicht-Marker). Der Abschnitt trägt `id="references"` nur, wenn die
 * Layout-Schleife es sagt (`referencesAnchor`, pro Seite genau ein Block).
 * Die Zeiträume `20XX – 20XX` sind Platzhalter, keine Fakten.
 */
const meta = {
  title: 'Blocks/Timeline',
  component: TimelineBlock,
  tags: ['autodocs'],
  parameters: {
    appShell: { maxWidth: '6xl' },
    docs: {
      description: {
        component:
          'Werdegang als Maßkette: vertikale Rail mit Planmarkern, jede Station eine eigene Fläche (`bg-sheet`, Haarlinie), damit zwei benachbarte Einträge nicht als ein Absatz lesen. Der Fortschrittsbalken läuft über `transform: scaleY()` und wird beim Scrollen gesetzt — in der Story steht er auf dem Startwert. Referenzen stehen als Einzeiler darunter; Schicht-Marker verlinken auf `/{locale}/architecture#layer-<key>`.',
      },
    },
  },
  args: { block: timelineDefault, locale: 'de', copy: mockCopy.de.timeline },
  argTypes: {
    block: { control: false },
    copy: { control: false },
    locale: { control: false },
    referencesAnchor: { control: 'boolean' },
  },
} satisfies Meta<typeof TimelineBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Fünf Stationen mit Rolle und mehrzeiligen Highlights. */
export const Default: Story = {};

/** Eine Station: Chip zeigt den Singular („1 Station"). */
export const SingleStation: Story = {
  args: { block: timelineSingle },
};

/** `maxRows` der Collection: zwölf Stationen, jede Karte mit eigenem Rahmen. */
export const ManyEntries: Story = {
  args: { block: timelineMany },
};

/** Ohne `heading` fehlt der Zähler-Chip — der Block beginnt direkt mit der Rail. */
export const WithoutHeading: Story = {
  args: { block: timelineWithoutHeading },
};

/** Leerer Zeitraum fällt auf `copy.emptyPeriod` zurück („Zeitraum folgt"). */
export const EmptyPeriod: Story = {
  args: { block: timelineEmptyPeriod },
};

/**
 * Werdegang mit Referenzen: hoerzu.de mit abgestimmtem Satz, BORA und Allianz
 * nur Name + Zeitraum. Der Abschnitt trägt `id="references"`.
 */
export const MitReferenzen: Story = {
  args: { block: careerTimelineBlock.de, referencesAnchor: true },
};

/** Englische Fassung (Copy `mockCopy.en`, Links `/en/architecture#layer-…`). */
export const MitReferenzenEn: Story = {
  args: {
    block: careerTimelineBlock.en,
    locale: 'en',
    copy: mockCopy.en.timeline,
    referencesAnchor: true,
  },
};

/**
 * Generische Beispiel-Referenz mit Satz und allen vier Schicht-Markern (je ein
 * Link in die Systemkarte, ≥ 44 px hoch). Keine echten Kundennamen.
 */
export const MitSchichtMarkern: Story = {
  args: { block: timelineReferenceMarkersBlock.de, referencesAnchor: true },
};

/**
 * NDA-Fallback: nur Name + Zeitraum (BORA, Allianz). Keine leeren Elemente,
 * kein Platzhaltertext, keine Marker-Zeile.
 */
export const NurNamenUndZeitraum: Story = {
  args: {
    block: {
      ...careerTimelineBlock.de,
      id: 'tl-nda-de',
      references: (careerTimelineBlock.de.references ?? []).filter(
        (reference) => !('description' in reference),
      ),
    },
    referencesAnchor: true,
  },
};

/**
 * Zwei Timeline-Blöcke mit Referenzen auf einer Seite: nur der ERSTE trägt
 * `id="references"` (Entscheidung der Layout-Schleife via
 * `referencesAnchorIndex`, hier über `PageComposition`). axe `duplicate-id`
 * bleibt sauber.
 */
export const ZweiBloeckeEineId: Story = {
  render: () => (
    <PageComposition
      variant="compact"
      locale="de"
      blocks={[careerTimelineBlock.de, timelineReferenceMarkersBlock.de]}
    />
  ),
};
