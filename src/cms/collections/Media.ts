import type { CollectionConfig } from 'payload';
import { revalidateAllFrontendCmsCaches } from '../cache/frontend/frontendCache';
import { protectedAuthorshipFields } from '../security/authorship';
import { sessionOnly } from '../security/apiKeyGuard';

export const Media: CollectionConfig = {
  slug: 'media',
  upload: {
    staticDir: 'public/media',
    adminThumbnail: 'thumbnail',
    // Bitmap formats only, no wildcard: SVG can carry script (stored XSS via
    // upload storage) and is deliberately excluded, as is anything non-image.
    // The size limit lives in src/payload.config.ts (upload.limits.fileSize).
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/avif'],
    // No server-side fetch of an arbitrary URL on upload (SSRF surface; media
    // is uploaded from files or via the MCP upload instructions only).
    pasteURL: false,
  },
  access: {
    read: () => true,
    // The MCP plugin already disables delete@media; this closes the same door
    // for the REST API (an API key is a full admin there).
    delete: sessionOnly,
  },
  hooks: {
    // Media is referenced from blocks and globals (OG images), so the affected
    // cache target cannot be pinpointed — flush broadly.
    afterChange: [() => revalidateAllFrontendCmsCaches()],
    afterDelete: [() => revalidateAllFrontendCmsCaches()],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    // Authorship is admin-only metadata; public reads must not carry it.
    ...protectedAuthorshipFields(),
  ],
};
