import type { Page } from '@/payload-types';

type LayoutBlock = NonNullable<Page['layout']>[number];

/**
 * Blocktypen, die selbst die `<h1>` der Seite rendern. Eine Seite mit einem
 * davon bekommt KEINE zusätzliche Titel-Überschrift — sonst stünden zwei `<h1>`
 * auf der Startseite (Seitentitel „Home“ über der Plankopf-Headline).
 */
const OWN_H1_BLOCK_TYPES = new Set<LayoutBlock['blockType']>(['hero', 'planHero']);

/** `true`, wenn kein Block der Seite eine eigene `<h1>` trägt. */
export function needsPageTitleHeading(layout: readonly LayoutBlock[]): boolean {
  return !layout.some((block) => OWN_H1_BLOCK_TYPES.has(block.blockType));
}

/**
 * Seitenkopf für Unterseiten ohne eigenen Einstiegsblock: der CMS-Seitentitel
 * als `<h1>`. Dieselbe Komponente nutzen die öffentliche Seite und die
 * Storybook-Kompositionen — eine Quelle für Markup und Abstände.
 */
export function PageTitleHeader({ title }: { title: string }) {
  return (
    <header className="mb-8 border-b border-line pb-6 pt-6 lg:pt-10">
      <h1 className="font-heading text-4xl font-bold tracking-[-0.03em] text-ink lg:text-5xl">
        {title}
      </h1>
    </header>
  );
}
