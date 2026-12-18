import Image from 'next/image';
import Link from 'next/link';
import type { Media, Page } from '@/payload-types';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import type { PlanHeroCopy } from '@/lib/translationBundles.server';
import { LAYER_KEYS } from '@/lib/layers';
import { mediaSrc } from '@/lib/mediaSrc';
import { safeHrefOrNull } from '@/lib/safeHref';
import { RequestLine, RequestNode } from '@/components/ui/RequestLine';

export type { PlanHeroCopy } from '@/lib/translationBundles.server';

type PlanHeroBlockData = Extract<NonNullable<Page['layout']>[number], { blockType: 'planHero' }>;

/** Fallback-Fokuspunkt, wenn das Media-Dokument keinen liefert (Konzept v2). */
const DEFAULT_OBJECT_POSITION = '50% 35%';

/** Ziel eines Schicht-Links: die Schicht in der Systemkarte. */
export function layerHref(locale: FrontendLocale, key: string): string {
  return `/${locale}/architecture#layer-${key}`;
}

function nonEmpty(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/** CTA nur bei Label UND sicherem Link. */
function cta(label: string | null | undefined, link: string | null | undefined) {
  const text = nonEmpty(label);
  const href = safeHrefOrNull(link);
  return text && href ? { text, href } : null;
}

function objectPosition(image: Media): string {
  const { focalX, focalY } = image;
  return typeof focalX === 'number' && typeof focalY === 'number'
    ? `${focalX}% ${focalY}%`
    : DEFAULT_OBJECT_POSITION;
}

/** Horizontale Lage der Anfrage-Linie in der Schnitt-Zeichnung (wie im Konzept-Mockup, 300/400). */
const LINE_X = '75%';

/**
 * Schnitt durch die vier Schichten — reine Zeichnung (`aria-hidden`): keine
 * Links, keine Tab-Stopps. Die Navigation steht als Schicht-Index im Band.
 *
 * Geometrie aus dem Konzept-Mockup: gestrichelte Oberkante, Haarlinien in
 * Tinte zwischen den Schichten, Bauteil-Rechtecke in App und Core, schraffiertes
 * Fundament mit 2-px-Tintenlinie, die Anfrage-Linie (`signal`) läuft senkrecht
 * bis zur Mitte der Datenschicht. Feste Zeilenhöhe in rem (`h-14`) → die
 * Linie endet ohne Messen auf dem letzten Knoten, `large-font` skaliert mit.
 */
function CutDrawing({
  hatchId,
  layerNames,
  requestLineLabel,
}: {
  hatchId: string;
  layerNames: PlanHeroCopy['layerNames'];
  requestLineLabel: string;
}) {
  return (
    <div aria-hidden="true" data-plan-hero="cut" className="relative select-none">
      {/* Beschriftung der Linie, links neben ihr (bricht um statt zu überlaufen). */}
      <p
        className="pb-2 text-right font-mono text-sm text-slate"
        style={{ paddingRight: `calc(100% - ${LINE_X} + 0.75rem)` }}
      >
        {requestLineLabel}
      </p>

      <div className="border-t border-dashed border-line-2">
        {LAYER_KEYS.map((key, index) => {
          const isData = key === 'data';
          return (
            <div
              key={key}
              className={`relative h-14 ${isData ? 'border-b-2 border-ink' : 'border-b border-ink/60'}`}
            >
              {isData && (
                <svg
                  className="absolute inset-0 h-full w-full text-ink"
                  aria-hidden="true"
                  focusable="false"
                >
                  <defs>
                    <pattern
                      id={hatchId}
                      width="7"
                      height="7"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(45)"
                    >
                      <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeOpacity="0.3" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill={`url(#${hatchId})`} />
                </svg>
              )}
              {key === 'app' && (
                <>
                  <span className="absolute inset-y-3 left-[55%] w-[10%] border border-ink" />
                  <span className="absolute inset-y-3 left-[82.5%] w-[10%] border border-ink" />
                </>
              )}
              {key === 'core' && (
                <span className="absolute inset-y-2.5 left-[55%] grid w-[37.5%] grid-cols-3 border border-ink">
                  <span className="border-r border-ink/50" />
                  <span className="border-r border-ink/50" />
                  <span />
                </span>
              )}
              <span className="relative flex h-full items-center">
                <span className="bg-paper pr-2 font-heading text-lg font-semibold text-ink">
                  {layerNames[key]}
                </span>
              </span>
              <RequestNode
                filled={index === LAYER_KEYS.length - 1}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ left: LINE_X }}
              />
            </div>
          );
        })}
      </div>

      {/* Linie: von der Oberkante der Zeichnung bis zur Mitte der Datenschicht. */}
      <div className="absolute top-0 bottom-7 w-0.5 -translate-x-1/2" style={{ left: LINE_X }}>
        <RequestLine className="left-0" />
      </div>
    </div>
  );
}

/**
 * Plankopf-Einstieg (`/de`, `/en`).
 *
 * Oberhalb der Falz: Rollenzeile → `h1` → Subline → CTAs → Verfügbarkeit
 * (links) und Plankopf + Schnitt-Zeichnung mit Anfrage-Linie (rechts, rein
 * dekorativ). Dieser Teil hängt NICHT vom Porträt ab — mit und ohne Foto ist er
 * Byte für Byte gleich, es gibt keine Layout-Verzweigung oberhalb der Falz.
 *
 * Unter der Falz: Übergangsband. Ohne Porträt Bandtext in Spalte 1–7 und
 * Schicht-Index in 9–12; mit Porträt nimmt das Bild Spalte 1–5 (4:5, Höhe vor
 * dem Laden fest), Text und Index stapeln sich in 7–12. Ohne `portrait.image`
 * wird das Bild-Element gar nicht gerendert.
 *
 * Der Schicht-Index (Links in die Systemkarte) existiert genau EINMAL, im Band:
 * eine Navigation-Landmark, ein Link-Satz. Die Zeichnung oben ist `aria-hidden`.
 *
 * Synchroner Prop-Renderer: rendert aus dem Server-Dispatcher und aus
 * `PreviewBlocks` (Live-Preview, Storybook).
 */
export function PlanHeroBlock({
  block,
  locale,
  copy,
}: {
  block: PlanHeroBlockData;
  locale: FrontendLocale;
  copy: PlanHeroCopy;
}) {
  const idBase = `plan-hero-${block.id ?? 'block'}`;
  const ids = {
    index: `${idBase}-index`,
    hint: `${idBase}-hint`,
  };

  const primary = cta(block.primaryLabel, block.primaryLink);
  const secondary = cta(block.secondaryLabel, block.secondaryLink);
  const availability = nonEmpty(block.availability);
  const planHeader = (block.planHeader ?? []).filter(
    (row) => nonEmpty(row.label) && nonEmpty(row.value),
  );

  const image =
    block.portrait?.image && typeof block.portrait.image === 'object' ? block.portrait.image : null;
  const imageSrc = image ? mediaSrc(image.url) : null;
  const portraitAlt = nonEmpty(block.portrait?.alt) ?? nonEmpty(image?.alt) ?? '';
  const caption = nonEmpty(block.portrait?.caption);
  const hasPortrait = Boolean(image && imageSrc);

  const bandParagraphs = (block.bandText ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const bandText =
    bandParagraphs.length > 0 ? (
      <div className="flex flex-col gap-5">
        {bandParagraphs.map((paragraph, index) =>
          index === 0 ? (
            <p
              key={index}
              className="max-w-[40ch] font-heading text-2xl leading-snug font-semibold tracking-[-0.01em] text-ink lg:text-3xl"
            >
              {paragraph}
            </p>
          ) : (
            <p key={index} className="max-w-[56ch] text-ink">
              {paragraph}
            </p>
          ),
        )}
      </div>
    ) : null;

  // Der EINE Schicht-Index (echte Navigation in die Systemkarte). Die
  // Anfrage-Linie oben ist Zeichnung (aria-hidden); ihre Bedeutung erreicht
  // Hilfstechnik hier einmal, als Name der Liste.
  const layerIndex = (
    <nav aria-labelledby={ids.index} aria-describedby={ids.hint}>
      <p id={ids.index} className="border-t-2 border-ink pt-2 font-heading font-bold text-ink">
        {copy.layerIndexLabel}
      </p>
      <ol aria-label={copy.requestLineLabel} className="mt-1 border-b-2 border-ink">
        {LAYER_KEYS.map((key) => (
          <li key={key} className="border-b border-line last:border-b-0">
            <Link
              href={layerHref(locale, key)}
              className="flex min-h-12 items-center py-2 font-heading text-lg font-semibold text-ink no-underline hover:text-sea hover:underline"
            >
              {copy.layerNames[key]}
            </Link>
          </li>
        ))}
      </ol>
      <p id={ids.hint} className="mt-3 text-sm text-slate">
        {copy.layerIndexHint}
      </p>
    </nav>
  );

  return (
    <section lang={locale} className="w-full bg-paper text-ink">
      <div className="mx-auto w-full max-w-[80rem]">
        {/* ── Oberhalb der Falz (in beiden Zuständen identisch) ── */}
        <div
          data-plan-hero="above-fold"
          className="grid grid-cols-1 gap-x-6 gap-y-10 pt-8 pb-12 lg:grid-cols-12 lg:pt-14 lg:pb-16"
        >
          <div className="lg:col-span-7">
            <p className="inline-block border-t-2 border-ink pt-2 font-heading text-lg leading-snug font-bold text-ink lg:text-xl">
              {block.roleLine}
            </p>
            <h1 className="mt-5 font-heading text-4xl leading-[1.02] font-extrabold tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
              {block.heading}
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-ink lg:text-xl">
              {block.subline}
            </p>

            {(primary || secondary) && (
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                {primary && (
                  <Link
                    href={primary.href}
                    className="inline-flex min-h-11 items-center bg-ink px-5 font-heading font-semibold text-paper no-underline hover:bg-sea"
                  >
                    {primary.text}
                  </Link>
                )}
                {secondary && (
                  <Link
                    href={secondary.href}
                    className="inline-flex min-h-11 items-center font-heading font-semibold text-sea underline decoration-1 underline-offset-[3px] hover:decoration-2"
                  >
                    {secondary.text}
                  </Link>
                )}
              </div>
            )}

            {availability && <p className="mt-6 text-base text-slate">{availability}</p>}
          </div>

          <div className="flex flex-col gap-8 lg:col-span-5 lg:col-start-8">
            {planHeader.length > 0 && (
              <div role="group" aria-label={copy.planHeaderLabel}>
                <dl className="border border-ink text-base">
                  {planHeader.map((row, index) => (
                    <div
                      key={row.id ?? index}
                      className="grid grid-cols-[minmax(0,38%)_minmax(0,1fr)] border-b border-line last:border-b-0"
                    >
                      <dt className="border-r border-line px-3 py-2 text-slate">{row.label}</dt>
                      <dd className="px-3 py-2 font-mono font-semibold break-words text-ink">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <CutDrawing
              hatchId={`${idBase}-hatch`}
              layerNames={copy.layerNames}
              requestLineLabel={copy.requestLineLabel}
            />
          </div>
        </div>

        {/* ── Übergangsband unter der Falz: Text, Schicht-Index, optional Porträt ── */}
        <div
          data-plan-hero="band"
          className="grid grid-cols-1 gap-x-6 gap-y-10 border-t border-line pt-16 pb-24 lg:grid-cols-12 lg:pb-32"
        >
          {hasPortrait && image && imageSrc && (
            <figure className="w-3/4 lg:col-span-5 lg:w-auto">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-line bg-sea-wash">
                <Image
                  src={imageSrc}
                  alt={portraitAlt}
                  fill
                  sizes="(min-width: 1280px) 500px, (min-width: 1024px) 40vw, 75vw"
                  className="object-cover"
                  style={{ objectPosition: objectPosition(image) }}
                />
              </div>
              {caption && <figcaption className="mt-2 text-sm text-slate">{caption}</figcaption>}
            </figure>
          )}

          {hasPortrait ? (
            <div className="flex flex-col gap-10 lg:col-span-6 lg:col-start-7">
              {bandText}
              {layerIndex}
            </div>
          ) : (
            <>
              {bandText && <div className="lg:col-span-7">{bandText}</div>}
              <div className="lg:col-span-4 lg:col-start-9">{layerIndex}</div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
