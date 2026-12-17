import { describe, expect, it } from 'vitest';
import type { Access } from 'payload';
import { isApiKeyUser, sessionOnly, usersRead } from '@/cms/security/apiKeyGuard';

const run = (access: Access, user: unknown) =>
  access({ req: { user } } as unknown as Parameters<Access>[0]);

describe('api key guard', () => {
  const session = { id: 1, collection: 'users' };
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

  it('usersRead: API key is limited to its own record', () => {
    expect(run(usersRead, session)).toBe(true);
    expect(run(usersRead, key)).toEqual({ id: { equals: 2 } });
    expect(run(usersRead, null)).toBe(false);
  });
});
