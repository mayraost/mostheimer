import Link from 'next/link';
import type { Page } from '@/payload-types';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import type { TopicMatrixCopy } from '@/lib/translationBundles.server';
import { safeHrefOrNull } from '@/lib/safeHref';

export type { TopicMatrixCopy } from '@/lib/translationBundles.server';

export type TopicMatrixBlockData = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'topicMatrix' }
>;

type TopicRow = NonNullable<TopicMatrixBlockData['offered']>[number];
type TopicView = { id: string; title: string; text: string | null };

function toTopics(rows: TopicRow[] | null | undefined, prefix: string): TopicView[] {
  return (rows ?? [])
    .map((row, index) => {
      const text = row.text?.trim();
      return {
        id: row.id ?? `${prefix}-${index}`,
        title: row.title?.trim() ?? '',
        text: text ? text : null,
      };
    })
    .filter((topic) => topic.title.length > 0);
}

/** CTA nur bei Label UND sicherem Link (sonst gar nichts, nie ein leerer Link). */
export function topicMatrixCta(
  label: string | null | undefined,
  link: string | null | undefined,
): { text: string; href: string } | null {
  const text = label?.trim();
  const href = safeHrefOrNull(link);
  return text && href ? { text, href } : null;
}

/**
 * Markierung „nicht im Angebot“: ein durchgestrichenes Planwerk-Kästchen.
 * Dekorativ (`aria-hidden`) — die Bedeutung trägt die Spaltenüberschrift als
 * Text; zusätzlich sind die Trennlinien gestrichelt statt durchgezogen. Damit
 * hängt der Unterschied nie an der Farbe.
 */
function NotOfferedMark() {
  return (
    <svg
      aria-hidden="true"
      data-tm="not-offered-mark"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      className="mt-[0.3em] shrink-0 text-slate"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="1.75" y="1.75" width="12.5" height="12.5" />
      <path d="M1.75 14.25 14.25 1.75" />
    </svg>
  );
}

/**
 * Gesprächs-/Nicht-Themen (Startseite, Arbeitsweise, Austausch): zwei Spalten
 * (mobil gestapelt), je eine semantische Liste unter einer Überschrift.
 * Optional ein sekundärer Link (nur bei Label + sicherem Link).
 *
 * Reiner Server-Renderer ohne Client-JS; funktioniert ohne JavaScript
 * unverändert.
 */
export function TopicMatrixBlock({
  block,
  locale,
  copy,
}: {
  block: TopicMatrixBlockData;
  locale: FrontendLocale;
  copy: TopicMatrixCopy;
}) {
  const offered = toTopics(block.offered, 'offered');
  const notOffered = toTopics(block.notOffered, 'not-offered');
  if (offered.length === 0 && notOffered.length === 0) return null;

  const idBase = `topic-matrix-${block.id ?? 'block'}`;
  const intro = block.intro?.trim();
  const cta = topicMatrixCta(block.ctaLabel, block.ctaLink);

  return (
    <section
      lang={locale}
      aria-labelledby={`${idBase}-heading`}
      data-topic-matrix=""
      className="w-full bg-paper text-ink"
    >
      <div className="mx-auto w-full max-w-[80rem] py-16 lg:py-24">
        <div className="max-w-[42rem]">
          <h2
            id={`${idBase}-heading`}
            className="font-heading text-3xl leading-tight font-extrabold tracking-[-0.02em] text-ink lg:text-4xl"
          >
            {block.heading}
          </h2>
          {intro && <p className="mt-4 text-lg text-ink">{intro}</p>}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12">
          {offered.length > 0 && (
            <div data-tm="offered" className="lg:col-span-6">
              <h3
                id={`${idBase}-offered`}
                className="border-b-2 border-ink pb-3 font-heading text-xl font-bold text-ink"
              >
                {copy.offeredLabel}
              </h3>
              <ul aria-labelledby={`${idBase}-offered`}>
                {offered.map((topic) => (
                  <li key={topic.id} className="border-b border-line py-4">
                    <p className="font-heading text-lg font-semibold text-ink">{topic.title}</p>
                    {topic.text && <p className="mt-1 text-slate">{topic.text}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {notOffered.length > 0 && (
            <div data-tm="not-offered" className="lg:col-span-5 lg:col-start-8">
              <h3
                id={`${idBase}-not-offered`}
                className="border-b-2 border-dashed border-line-2 pb-3 font-heading text-xl font-bold text-ink"
              >
                {copy.notOfferedLabel}
              </h3>
              <ul aria-labelledby={`${idBase}-not-offered`}>
                {notOffered.map((topic) => (
                  <li
                    key={topic.id}
                    className="flex gap-x-3 border-b border-dashed border-line-2 py-4"
                  >
                    <NotOfferedMark />
                    <div>
                      <p className="text-lg text-ink">{topic.title}</p>
                      {topic.text && <p className="mt-1 text-slate">{topic.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {cta && (
          <p className="mt-10">
            <Link
              href={cta.href}
              className="inline-flex min-h-11 items-center font-heading font-semibold text-sea underline decoration-1 underline-offset-[3px] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sea"
            >
              {cta.text}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
