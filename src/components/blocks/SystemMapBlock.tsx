import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import type { SystemMapCopy } from '@/lib/translationBundles.server';
import { SystemMapTabs } from '@/components/blocks/SystemMapTabs';
import { toLayerViews, type SystemMapBlockData } from '@/components/blocks/systemMapLogic';

export type { SystemMapCopy } from '@/lib/translationBundles.server';
export { nextLayerIndex } from '@/components/blocks/systemMapLogic';

/**
 * No-JS-Fallback: ohne JavaScript gibt es keine Tab-Bedienung, also werden
 * die Tabs (und der Tastatur-Hinweis) ausgeblendet und alle vier Panels
 * untereinander gezeigt, mit `listLabel` als Überschrift. Mit JavaScript
 * behandelt der Browser den `<noscript>`-Inhalt als Text — die Regeln greifen
 * nie. Statischer String ohne Daten (keine Injektion möglich), gescoped auf
 * `[data-system-map]`.
 */
export const SYSTEM_MAP_NOSCRIPT_CSS = [
  '[data-system-map] [data-sm="tabs"]{display:none}',
  '[data-system-map] [data-sm="list-label"]{display:block}',
  '[data-system-map] [data-sm="panels"]{grid-column:1/-1}',
  '[data-system-map] [data-sm-panel]{grid-area:auto;visibility:visible}',
].join('');

/**
 * Systemkarte (`/architecture`): vier Schichten als Tablist mit Panels (Titel,
 * Zusammenfassung, bis zu drei Belege von dieser Website).
 *
 * Synchroner Prop-Renderer (Server-Dispatcher und `PreviewBlocks`). Die
 * Bedienung steckt in der Client-Insel `SystemMapTabs`; das SSR-Markup ist
 * bereits das fertige Tab-Layout (erste Schicht aktiv). Deep Link
 * `#layer-<key>` wählt die Schicht nach dem Mount, ohne Layout-Sprung.
 *
 * Die Panel-IDs `layer-<key>` sind die Deep-Link-Ziele aus PlanHero und
 * Werdegang — deshalb erwartet die Seite genau EINE Systemkarte.
 */
export function SystemMapBlock({
  block,
  locale,
  copy,
}: {
  block: SystemMapBlockData;
  locale: FrontendLocale;
  copy: SystemMapCopy;
}) {
  const layers = toLayerViews(block.layers);
  if (layers.length === 0) return null;

  const idBase = `system-map-${block.id ?? 'block'}`;
  const headingId = `${idBase}-heading`;
  const intro = block.intro?.trim();

  return (
    <section lang={locale} data-system-map="" className="w-full bg-paper text-ink">
      <noscript dangerouslySetInnerHTML={{ __html: `<style>${SYSTEM_MAP_NOSCRIPT_CSS}</style>` }} />
      <div className="mx-auto w-full max-w-[80rem] py-16 lg:py-24">
        <div className="max-w-[42rem]">
          <h2
            id={headingId}
            className="font-heading text-3xl leading-tight font-extrabold tracking-[-0.02em] text-ink lg:text-4xl"
          >
            {block.heading}
          </h2>
          {intro && <p className="mt-4 text-lg text-ink">{intro}</p>}
        </div>

        {/* `hidden`-Klasse statt `hidden`-Attribut: Preflight setzt `[hidden]` mit
            `!important` auf `display:none`, das könnte der No-JS-Style nicht lösen. */}
        <p data-sm="list-label" className="mt-10 hidden font-heading text-xl font-bold text-ink">
          {copy.listLabel}
        </p>

        <div className="mt-10">
          <SystemMapTabs layers={layers} copy={copy} labelledBy={headingId} idBase={idBase} />
        </div>
      </div>
    </section>
  );
}
