import type { Access } from 'payload';

/**
 * Payload sets `user._strategy = 'api-key'` for requests authenticated with a
 * user API key (the MCP client). The key's power is the owner user's power —
 * and `users` has no roles — so over plain REST a key could create/delete
 * users and `POST /api/users/:id/api-key/reveal` other users' keys, even though
 * the MCP plugin's own scope only exposes read tools (review 17.12.2026).
 *
 * These helpers keep identity management and destructive media operations
 * session-only (admin panel login), independent of the MCP scope.
 */
export function isApiKeyUser(user: unknown): boolean {
  return (user as { _strategy?: unknown } | null | undefined)?._strategy === 'api-key';
}

/** Logged in through a session/JWT — never through an API key. */
export const sessionOnly: Access = ({ req: { user } }) => Boolean(user) && !isApiKeyUser(user);

/**
 * Logged-in sessions read every user (admin panel); an API key only reads its
 * own record, so a leaked key cannot enumerate other users' sessions.
 */
export const usersRead: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (isApiKeyUser(user)) return { id: { equals: user.id } };
  return true;
};
