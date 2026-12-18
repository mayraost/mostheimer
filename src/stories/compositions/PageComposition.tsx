import type { Page } from '@/payload-types';
import { PreviewBlockRenderer } from '@/components/preview/PreviewBlocks';
import { isRepeatedSystemMap } from '@/components/blocks/systemMapLogic';
import { referencesAnchorIndex } from '@/components/blocks/timelineLogic';
import type { PreviewCopy } from '@/components/preview/PreviewBlocks';
import type { ProjectShowcaseView } from '@/components/blocks/ProjectShowcaseBlock';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { previewCopyByLocale } from '@/stories/fixtures/features';
import { PageTitleHeader, needsPageTitleHeading } from '@/components/layout/PageTitleHeader';

/**
 * Kompositions-Werkbank: setzt eine ganze Seite aus einem `Page['layout']`-Array
 * zusammen — mit demselben Client-Dispatcher, den die Live-Preview im Admin
 * nutzt (`PreviewBlockRenderer`). Er braucht keinen Request-Kontext und keine
 * `'use cache'`-Reads; `BlockRenderer` (`components/blocks.tsx`) ist dagegen
 * nicht storybar.
 *
 * Rahmung wie die öffentliche Seite (`<article class="mx-auto max-w-[80rem]">`),
 * aber ohne `SiteChrome`: Header/Footer lesen im Betrieb Server-Daten, und eine
 * Komposition soll den Block-Rhythmus zeigen, nicht die Chrome.
 *
 * `variant` und `locale` sind getrennte Props (wie bei `PreviewLive`):
 * `variant` (`home`/`compact`) entscheidet den Hero-Look, `locale` (`de`/`en`)
 * die Sprachvarianten (Bento-Anker `architektur`/`architecture`, Listen-Pfad)
 * und die Default-Copy. Beides lässt sich unabhängig setzen.
 *
 * Die Plankopf-Seiten (`Compositions/Plankopf Start`, `Architecture`,
 * `Principles`, `Career`, `Contact`) entstehen aus DERSELBEN Fixture-Quelle wie
 * die Block-Stories: `@/stories/fixtures/plankopf` (`plankopfStartPage`,
 * `architecturePage`, … je `de`/`en`).
 *
 * `title` spiegelt den CMS-Seitentitel: wie auf der öffentlichen Seite wird er
 * nur dann als `<h1>` gerendert (`PageTitleHeader`), wenn kein Block selbst
 * eine H1 trägt (`hero`, `planHero`).
 */
export type CompositionVariant = 'home' | 'compact';

export type PageCompositionProps = {
  /** Die Seite als Block-Array, wie Payload sie in `layout` speichert. */
  blocks: NonNullable<Page['layout']>;
  /** Hero-Variante der Seite: `home` nur für die Startseite. */
  variant: CompositionVariant;
  /** Inhaltssprache; Default `de`. */
  locale?: FrontendLocale;
  /** Block-Copy; Default sind die Story-Fixtures der Locale (`mockCopy` + Registry-Seeds). */
  copy?: PreviewCopy;
  /** Nur für Seiten mit `projectShowcase`-Block. */
  projectListing?: ProjectShowcaseView;
  /** CMS-Seitentitel; H1 nur ohne eigenen Einstiegsblock. */
  title?: string;
};

export function PageComposition({
  blocks,
  variant,
  locale = 'de',
  copy = previewCopyByLocale[locale],
  projectListing,
  title,
}: PageCompositionProps) {
  // Wie die öffentliche Seite: genau ein Block trägt `#references`.
  const referencesIndex = referencesAnchorIndex(blocks);
  return (
    <article className="mx-auto w-full max-w-[80rem]">
      {title && needsPageTitleHeading(blocks) && <PageTitleHeader title={title} />}
      {blocks.map((block, index) =>
        // Wie die öffentliche Seite: nur die erste Systemkarte rendert.
        isRepeatedSystemMap(blocks, index) ? null : (
          <PreviewBlockRenderer
            key={block.id ?? index}
            block={block}
            locale={locale}
            variant={variant}
            copy={copy}
            projectListing={projectListing}
            referencesAnchor={index === referencesIndex}
          />
        ),
      )}
    </article>
  );
}
