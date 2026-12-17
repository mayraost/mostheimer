import { describe, expect, it } from 'vitest';
import type { Access } from 'payload';
import {
  adminOnly,
  isAdminSession,
  isApiKeyUser,
  sessionOnly,
  usersRead,
  usersUpdate,
} from '@/cms/security/apiKeyGuard';

const run = (access: Access, user: unknown) =>
  access({ req: { user } } as unknown as Parameters<Access>[0]);

describe('api key guard', () => {
  const session = { id: 1, collection: 'users' };
  const admin = { id: 1, collection: 'users', roles: ['admin'] };
  const editor = { id: 3, collection: 'users', roles: ['editor'] };
  const key = { id: 2, collection: 'users', _strategy: 'api-key' };

  it('recognises API-key authenticated users only', () => {
    expect(isApiKeyUser(key)).toBe(true);
    expect(isApiKeyUser(session)).toBe(false);
    expect(isApiKeyUser(null)).toBe(false);
  });

  it('sessionOnly: session yes, API key no, anonymous no', () => {
    expect(run(sessionOnly, session)).toBe(true);
    expect(run(sessionOnly, key)).toBe(false);
    expect(run(sessionOnly, null)).toBe(false);
  });

  it('adminOnly: only a session holding the admin role', () => {
    expect(isAdminSession(admin)).toBe(true);
    expect(run(adminOnly, admin)).toBe(true);
    expect(run(adminOnly, editor)).toBe(false);
    expect(run(adminOnly, session)).toBe(false);
    expect(run(adminOnly, { ...admin, _strategy: 'api-key' })).toBe(false);
    expect(run(adminOnly, null)).toBe(false);
  });

  it('usersRead: editors and API keys only see their own record', () => {
    expect(run(usersRead, admin)).toBe(true);
    expect(run(usersRead, editor)).toEqual({ id: { equals: 3 } });
    expect(run(usersUpdate, admin)).toBe(true);
    expect(run(usersUpdate, editor)).toEqual({ id: { equals: 3 } });
    expect(run(usersUpdate, key)).toBe(false);
  });

  it('usersRead: API key is limited to its own record', () => {
    expect(run(usersRead, key)).toEqual({ id: { equals: 2 } });
    expect(run(usersRead, null)).toBe(false);
  });
});
