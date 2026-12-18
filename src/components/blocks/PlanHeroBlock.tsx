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

/**
 * Plankopf-Einstieg (`/de`, `/en`).
 *
 * Oberhalb der Falz: Rollenzeile → `h1` → Subline → CTAs → Verfügbarkeit
 * (links) und Plankopf + Schicht-Index mit Anfrage-Linie (rechts). Dieser Teil
 * hängt NICHT vom Porträt ab — mit und ohne Foto ist er Byte für Byte gleich,
 * es gibt keine Layout-Verzweigung oberhalb der Falz.
 *
 * Unter der Falz: Übergangsband. Ohne Porträt steht der Bandtext in Spalte
 * 1–7; mit Porträt nimmt das Bild Spalte 1–5 (4:5, Höhe vor dem Laden fest),
 * der Text rückt nach 7–12. Ohne `portrait.image` wird das Bild-Element gar
 * nicht gerendert.
 *
 * Der Schicht-Index existiert genau EINMAL (oberhalb der Falz, mit der
 * Anfrage-Linie): ein Link-Satz, eine Navigation-Landmark.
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
    request: `${idBase}-request`,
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

            <nav aria-labelledby={ids.index} aria-describedby={`${ids.request} ${ids.hint}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t-2 border-ink pt-2">
                <p id={ids.index} className="font-heading font-bold text-ink">
                  {copy.layerIndexLabel}
                </p>
                <p id={ids.request} className="font-mono text-sm text-slate">
                  {copy.requestLineLabel}
                </p>
              </div>

              <div className="relative">
                <RequestLine className="right-6" />
                <ol className="border-b-2 border-ink">
                  {LAYER_KEYS.map((key, index) => (
                    <li key={key} className="relative border-b border-line last:border-b-0">
                      <Link
                        href={layerHref(locale, key)}
                        className="flex min-h-12 items-center py-2 pr-14 font-heading text-lg font-semibold text-ink no-underline hover:text-sea hover:underline"
                      >
                        {copy.layerNames[key]}
                      </Link>
                      <RequestNode
                        filled={index === LAYER_KEYS.length - 1}
                        className="absolute top-1/2 right-[calc(1.5rem-5px)] -translate-y-1/2"
                      />
                    </li>
                  ))}
                </ol>
              </div>

              <p id={ids.hint} className="mt-3 text-sm text-slate">
                {copy.layerIndexHint}
              </p>
            </nav>
          </div>
        </div>

        {/* ── Übergangsband unter der Falz ── */}
        {(hasPortrait || bandParagraphs.length > 0) && (
          <div
            data-plan-hero="band"
            className="grid grid-cols-1 gap-x-6 gap-y-8 border-t border-line pt-16 pb-24 lg:grid-cols-12 lg:pb-32"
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

            {bandParagraphs.length > 0 && (
              <div
                className={`flex flex-col gap-5 ${hasPortrait ? 'lg:col-span-6 lg:col-start-7' : 'lg:col-span-7'}`}
              >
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
            )}
          </div>
        )}
      </div>
    </section>
  );
}
