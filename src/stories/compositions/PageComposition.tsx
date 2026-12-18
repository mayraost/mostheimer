import type { Page } from '@/payload-types';
import { PreviewBlockRenderer } from '@/components/preview/PreviewBlocks';
import type { PreviewCopy } from '@/components/preview/PreviewBlocks';
import type { ProjectShowcaseView } from '@/components/blocks/ProjectShowcaseBlock';
import { previewCopy } from '@/stories/fixtures/features';

/**
 * Kompositions-Werkbank: setzt eine ganze Seite aus einem `Page['layout']`-Array
 * zusammen — mit demselben Client-Dispatcher, den die Live-Preview im Admin
 * nutzt (`PreviewBlockRenderer`). Er braucht keinen Request-Kontext und keine
 * `'use cache'`-Reads; `BlockRenderer` (`components/blocks.tsx`) ist dagegen
 * nicht storybar.
 *
 * Rahmung wie die öffentliche Seite (`<article class="mx-auto max-w-6xl">`),
 * aber ohne `SiteChrome`: Header/Footer lesen im Betrieb Server-Daten, und eine
 * Komposition soll den Block-Rhythmus zeigen, nicht die Chrome.
 *
 * `variant` folgt `PreviewLive`: der Wert geht als `locale`-Prop an den
 * Dispatcher und entscheidet Hero `home`/`compact`. Nebenwirkung (vorbestehend):
 * Blöcke, die `locale` für Sprachvarianten lesen (Bento: Anker-ID
 * `architektur`/`architecture`), sehen dann `home`/`compact` statt `de`/`en`
 * und fallen auf die englische Variante. Labels kommen aus `copy`, nicht aus
 * `locale`.
 *
 * GATE 2 hängt hier an (eine Fixture-Quelle: dieselben Block-Fixtures wie die
 * Block-Stories unter `Blocks/`, keine Kopien):
 * - `Compositions/Plankopf Start` (ohne und mit Porträt)
 * - `Compositions/Architecture`
 * - `Compositions/Principles`
 * - `Compositions/Career`
 * - `Compositions/Contact`
 * VORBEDINGUNG für Gate 2: `PreviewBlockRenderer` (und `PreviewLive`) bekommen
 * ein eigenes `variant`-Prop, statt `variant` über `locale` zu reichen. Erst
 * dann können Kompositionen `de`/`en` und `home`/`compact` unabhängig setzen,
 * und dieser Helper reicht beides getrennt durch.
 * Dafür wächst `PreviewCopy` um die Plankopf-Copy-Bundles (Task 5/6) und der
 * Dispatcher um die Plankopf-Blöcke — beides gehört zu Gate 2, nicht hierher.
 */
export type CompositionVariant = 'home' | 'compact';

export type PageCompositionProps = {
  /** Die Seite als Block-Array, wie Payload sie in `layout` speichert. */
  blocks: NonNullable<Page['layout']>;
  /** Hero-Variante der Seite: `home` nur für die Startseite. */
  variant: CompositionVariant;
  /** Block-Copy; Default sind die Story-Fixtures (`mockCopy` + Registry-Seeds). */
  copy?: PreviewCopy;
  /** Nur für Seiten mit `projectShowcase`-Block. */
  projectListing?: ProjectShowcaseView;
};

export function PageComposition({
  blocks,
  variant,
  copy = previewCopy,
  projectListing,
}: PageCompositionProps) {
  return (
    <article className="mx-auto w-full max-w-6xl">
      {blocks.map((block, index) => (
        <PreviewBlockRenderer
          key={block.id ?? index}
          block={block}
          locale={variant}
          copy={copy}
          projectListing={projectListing}
        />
      ))}
    </article>
  );
}
