import { APIError } from 'payload';
import type { CollectionBeforeOperationHook } from 'payload';

/**
 * `locale=all` returns every locale of a localized document in one response.
 * With per-locale draft status that can mix a published locale with an
 * unpublished draft of another one. Anonymous callers always request a single
 * concrete locale (the site and the documented API do), so `all` is reserved
 * for authenticated users (admin panel, MCP) — review 17.12.2026, M7.
 */
export const rejectAnonymousAllLocales: CollectionBeforeOperationHook = ({ args, req }) => {
  if (!req.user && req.locale === 'all') {
    throw new APIError('locale=all requires authentication.', 400);
  }
  return args;
};
