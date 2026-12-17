import type { Metadata } from 'next';
import { connection } from 'next/server';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import configPromise from '@payload-config';
import { PreviewProjectLive } from '@/components/preview/PreviewProjectLive';
import { loadProjectDetailCopy } from '@/lib/translationBundles.server';
import { toUrlSlug } from '@/cms/slugField';
import { PREVIEW_DEPTH } from '@/cms/preview/constants';
import type { FrontendLocale } from '@/cms/cache/frontend/frontendCache';

export const metadata: Metadata = {
  title: 'Live Preview – Project',
  robots: { index: false, follow: false },
};

/**
 * Live preview of a `projects` document (`/[locale]/preview/project?slug=…`),
 * opened by the Payload admin in its live-preview iframe.
 *
 * Same split as `preview/page.tsx`: this server component owns the auth gate and
 * the draft fetch (`draft: true`, `overrideAccess: false`, user passed), the
 * client island (`PreviewProjectLive`) merges the admin's form values through
 * `useLivePreview`. Nothing is cached: `connection()` makes the route
 * request-time only and `next.config.ts` serves `/preview*` as `private, no-store`.
 * Operator-facing notices are static copy on purpose (an editor must not be able
 * to blank out "no access").
 */
export const instant = false;

export function generateStaticParams() {
  return ['en', 'de'].map((locale) => ({ locale }));
}

async function getRequestServerURL(): Promise<string> {
  const headersList = await headers();
  const host = headersList.get('host') ?? 'localhost:3000';
  const proto = (headersList.get('x-forwarded-proto') ?? 'http').split(',')[0].trim();
  return `${proto}://${host}`;
}

function Notice({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-3 font-heading text-3xl font-bold text-primary">{title}</h1>
      <p className="mx-auto max-w-xl text-lg opacity-80">{message}</p>
    </div>
  );
}

export default async function ProjectPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale?: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: rawLocale } = await params;
  const locale: FrontendLocale = rawLocale === 'de' ? 'de' : 'en';
  const search = await searchParams;
  const slugParam = Array.isArray(search.slug) ? undefined : search.slug;
  const slug = slugParam ? toUrlSlug(slugParam) : '';

  // Before payload.auth (reads Date.now()): keep the route request-time only.
  await connection();

  const payload = await getPayload({ config: configPromise });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) {
    return (
      <Notice
        title="Kein Zugang"
        message="Live Preview erfordert eine Payload-Admin-Anmeldung (payload-token-Cookie)."
      />
    );
  }

  if (!slug) {
    return (
      <Notice
        title="Noch kein Slug"
        message="Speichere das Projekt (Titel + Slug), dann erscheint die Vorschau."
      />
    );
  }

  let project = null;
  try {
    const { docs } = await payload.find({
      collection: 'projects',
      where: { slug: { equals: slug } },
      draft: true,
      depth: PREVIEW_DEPTH,
      limit: 1,
      locale,
      overrideAccess: false,
      user,
    });
    project = docs?.[0] ?? null;
  } catch (error) {
    console.warn(`[live-preview] Projekt-Draft-Fetch fehlgeschlagen (slug: ${slug}).`, error);
    return (
      <Notice
        title="Vorschau nicht verfügbar"
        message="Der Draft-Fetch ist fehlgeschlagen — bitte Logs prüfen und erneut speichern."
      />
    );
  }

  if (!project) {
    return (
      <Notice
        title="Kein Projekt gefunden"
        message={`Kein Projekt mit Slug „${slug}“ in dieser Locale (${locale}). Speichere zuerst.`}
      />
    );
  }

  const copy = await loadProjectDetailCopy(locale);
  return (
    <>
      <div className="mb-2 text-center text-xs text-muted-foreground">
        Live Preview – Projekt {slug} ({locale})
      </div>
      <PreviewProjectLive
        initialProject={project}
        serverURL={await getRequestServerURL()}
        locale={locale}
        copy={copy}
        incompleteHint="Titel und Slug eintragen, dann erscheint die Vorschau."
      />
    </>
  );
}
