import React from 'react';
import Link from 'next/link';

import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import type { LayerNames } from '@/lib/layers';
import { splitParagraphs } from '../ui/industrial';
import { TimelineRail } from './TimelineRail';
import {
  REFERENCES_ANCHOR_ID,
  layerMarkerHref,
  toReferenceViews,
  type TimelineBlockData,
} from './timelineLogic';

export type { TimelineBlockData } from './timelineLogic';

type TimelineEntry = NonNullable<TimelineBlockData['entries']>[number];

/**
 * Werdegang: Maßkette der Stationen (vertikale Rail, Mono-Zeitraum in eigener
 * Spalte, jede Station mit eigener Fläche) und darunter die Referenzen als
 * Einzeiler (Name, Zeitraum, optional ein Satz und Schicht-Marker).
 *
 * `locale` baut die Schicht-Links (`/{locale}/architecture#layer-<key>`); die
 * Stations- und Referenztexte kommen lokalisiert aus dem CMS.
 */
export type TimelineCopy = {
  stationSingular: string;
  stationPlural: string;
  emptyPeriod: string;
  /** Label of the references list (`blocks.timeline.referencesLabel`). */
  referencesLabel: string;
  /** Label of the layer markers (`blocks.timeline.layerMarkerLabel`). */
  layerMarkerLabel: string;
  /** Public layer names (`layers.<key>.name`), for the layer markers. */
  layerNames: LayerNames;
};

export function TimelineBlock({
  block,
  locale,
  copy,
  referencesAnchor = false,
}: {
  block: TimelineBlockData;
  locale: FrontendLocale;
  /** Shell copy (`blocks.timeline` + layer names), read by the dispatcher. */
  copy: TimelineCopy;
  /**
   * Trägt der Referenz-Abschnitt `id="references"`? Entscheidet die
   * Layout-Schleife (`referencesAnchorIndex`): pro Seite genau ein Block.
   */
  referencesAnchor?: boolean;
}) {
  const entries = block.entries ?? [];
  const references = toReferenceViews(block.references);
  const stationWord = entries.length === 1 ? copy.stationSingular : copy.stationPlural;
  const idBase = `timeline-${block.id ?? 'block'}`;
  const referencesHeading = block.referencesHeading?.trim() || copy.referencesLabel;
  // Ohne Block-Überschrift ist die Referenzliste die erste Überschrift des
  // Blocks und steht deshalb eine Ebene höher.
  const ReferencesHeading = block.heading ? 'h3' : 'h2';

  return (
    <section lang={locale} className="w-full border-t border-line pt-6 pb-14 lg:py-14">
      <div className="mx-auto w-full max-w-4xl">
        {block.heading && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-heading text-2xl font-bold tracking-[-0.02em] text-ink lg:text-3xl">
              {block.heading}
            </h2>
            <span className="mono-label border border-line-2 px-2 py-1 text-ink">
              {[entries.length, stationWord].filter(Boolean).join(' ')}
            </span>
          </div>
        )}

        {entries.length > 0 && (
          <TimelineRail>
            {entries.map((entry: TimelineEntry, index) => (
              <li
                key={entry.id ?? entry.company}
                data-station
                className="group/station relative pb-4 pl-7 last:pb-0 md:flex md:items-stretch md:gap-0 md:pl-0"
              >
                {/* Maßketten-Punkt: quadratischer Planmarker auf der Rail
                    (Ink-Rahmen, Sea-Kern). Die aktive Station bekommt einen
                    Sea-Rahmen — reine Orientierung, kein Zustand mit Bedeutung. */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-5 flex h-3.5 w-3.5 items-center justify-center md:left-[140px]"
                >
                  <span className="h-3.5 w-3.5 border border-ink bg-paper group-data-[active]/station:border-sea" />
                  <span className="absolute h-1.5 w-1.5 bg-sea" />
                </span>

                {/* Zeitraum-Spalte: feste Breite, rechtsbündig, Mono. */}
                <div className="hidden shrink-0 pt-4 pr-4 md:block md:w-[148px] md:text-right">
                  <p className="mono-label leading-relaxed text-slate">
                    {entry.period || copy.emptyPeriod}
                  </p>
                  <p className="mono-label mt-1 text-sea">{String(index + 1).padStart(2, '0')}</p>
                </div>

                {/* Stationsfläche: eigene Fläche + Haarlinie, damit zwei
                    benachbarte Stationen nie als ein Absatz lesen. */}
                <div className="min-w-0 flex-1 border border-line bg-sheet p-4 group-data-[active]/station:border-line-2 md:ml-4 lg:p-5">
                  <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 md:hidden">
                    <p className="mono-label text-slate">{entry.period || copy.emptyPeriod}</p>
                    <p className="mono-label text-sea">{String(index + 1).padStart(2, '0')}</p>
                  </div>
                  <h3 className="font-heading text-lg font-semibold tracking-tight text-ink">
                    {entry.company}
                  </h3>
                  {entry.role && <p className="mono-meta mt-1 text-slate">{entry.role}</p>}
                  {entry.highlights && (
                    <div className="mt-3 space-y-2">
                      {splitParagraphs(entry.highlights).map((para, i) => (
                        <p key={i} className="text-base leading-relaxed text-slate">
                          {para}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </TimelineRail>
        )}

        {references.length > 0 && (
          <section
            id={referencesAnchor ? REFERENCES_ANCHOR_ID : undefined}
            // Bewusst OHNE `aria-labelledby`: benannte `<section>` = Landmark,
            // und zwei Werdegang-Blöcke mit „Referenzen“ ergäben zwei gleich
            // benannte Landmarks (axe `landmark-unique`). Die Überschrift
            // gliedert trotzdem.
            data-timeline="references"
            // Sticky-Header: unter `lg` 64 px (`h-16`), ab `lg` 88 px
            // (`lg:h-[88px]`). `html` hat global `scroll-padding-top: 6rem`
            // (96 px, globals.css) — das ADDIERT sich zu `scroll-margin-top`.
            // Unter `lg` reicht es (32 px Luft), ab `lg` legt `lg:scroll-mt-4`
            // 16 px drauf → 112 px = 24 px Luft unter dem 88-px-Header. In rem,
            // wächst also mit `large-font` mit (gemessen, siehe Task-6-Report).
            className="mt-12 lg:scroll-mt-4"
          >
            <ReferencesHeading className="border-b-2 border-ink pb-3 font-heading text-xl font-bold text-ink">
              {referencesHeading}
            </ReferencesHeading>
            <ul>
              {references.map((reference) => {
                const markerLabelId = `${idBase}-${reference.id}-layers`;
                return (
                  <li
                    key={reference.id}
                    data-reference=""
                    className="border-b border-line py-4 lg:grid lg:grid-cols-12 lg:gap-x-6"
                  >
                    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:col-span-4">
                      <span className="font-heading text-lg font-semibold text-ink">
                        {reference.name}
                      </span>
                      {reference.period && (
                        <span className="font-mono text-sm text-slate">{reference.period}</span>
                      )}
                    </p>
                    {(reference.description || reference.layers.length > 0) && (
                      <div className="mt-1 lg:col-span-8 lg:mt-0">
                        {reference.description && (
                          <p className="text-ink">{reference.description}</p>
                        )}
                        {reference.layers.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                            <span id={markerLabelId} className="font-mono text-sm text-slate">
                              {copy.layerMarkerLabel}
                            </span>
                            <ul aria-labelledby={markerLabelId} className="flex flex-wrap gap-2">
                              {reference.layers.map((layer) => (
                                <li key={layer}>
                                  <Link
                                    href={layerMarkerHref(locale, layer)}
                                    data-layer-marker={layer}
                                    className="inline-flex min-h-11 items-center border border-line-2 px-3 font-mono text-sm text-sea underline decoration-1 underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea"
                                  >
                                    {copy.layerNames[layer]}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </section>
  );
}
