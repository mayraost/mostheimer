'use client';

/**
 * Live preview of ONE project (client island) — the same mechanism as
 * `PreviewLive` for pages: Payload's official `useLivePreview` hook merges the
 * admin's form values into `initialProject` and the view re-renders from DATA,
 * with no navigation, no `router.refresh()` and no cache tag.
 *
 * The merged value is form data, so it is mapped through the same
 * `toProjectView` the public detail route uses; a document that is still
 * incomplete (no slug yet) renders a neutral hint instead of crashing the frame.
 *
 * Security: same contract as `PreviewLive` — the auth gate and the draft fetch
 * live in `preview/project/page.tsx` (server); `serverURL` is derived from the
 * request headers and is both the postMessage origin filter and the base of the
 * merge request (authorized by the admin's own `payload-token` cookie).
 */
import { useLivePreview } from '@payloadcms/live-preview-react';
import type { Project } from '@/payload-types';
import { PREVIEW_DEPTH } from '@/cms/preview/constants';
import type { FrontendLocale } from '@/cms/cache/frontend/routes';
import { ProjectDetail } from '@/components/projects/ProjectDetail';
import type { ProjectDetailCopy } from '@/components/projects/ProjectDetail';
import { toProjectView } from '@/components/projects/projectView';

export function PreviewProjectLive({
  initialProject,
  serverURL,
  locale,
  copy,
  incompleteHint,
}: {
  initialProject: Project;
  serverURL: string;
  locale: FrontendLocale;
  copy: ProjectDetailCopy;
  incompleteHint: string;
}) {
  const { data } = useLivePreview<Project>({
    initialData: initialProject,
    serverURL,
    depth: PREVIEW_DEPTH,
  });

  const view = toProjectView(data, locale);
  if (!view) {
    return <p className="mono-label py-16 text-center text-muted-foreground">{incompleteHint}</p>;
  }
  return <ProjectDetail project={view} copy={copy} />;
}
