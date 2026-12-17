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

type RoleUser = { id?: number | string; roles?: unknown } | null | undefined;

/** Admin = logged in through a session (never an API key) AND holds the `admin` role. */
export function isAdminSession(user: unknown): boolean {
  if (!user || isApiKeyUser(user)) return false;
  const roles = (user as RoleUser)?.roles;
  return Array.isArray(roles) && roles.includes('admin');
}

/** Logged in through a session/JWT — never through an API key. */
export const sessionOnly: Access = ({ req: { user } }) => Boolean(user) && !isApiKeyUser(user);

/** Identity management and destructive media operations: admin sessions only. */
export const adminOnly: Access = ({ req: { user } }) => isAdminSession(user);

/**
 * Admins read every user (admin panel). Everyone else — editors and API keys
 * alike — only reads their own record, so neither a leaked key nor a low-
 * privilege login can enumerate other users' sessions or key metadata.
 */
export const usersRead: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (isAdminSession(user)) return true;
  return { id: { equals: user.id } };
};

/** Admins update anyone; an editor session only their own record (roles are field-gated). */
export const usersUpdate: Access = ({ req: { user } }) => {
  if (!user || isApiKeyUser(user)) return false;
  if (isAdminSession(user)) return true;
  return { id: { equals: user.id } };
};
