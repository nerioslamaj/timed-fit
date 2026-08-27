import { describe, it, expect, vi } from 'vitest';
import { AuthModel } from './auth.model';
import type { GraphQLContext } from '../../context';

function mockContext(overrides?: {
  signInError?: { message: string } | null;
  verifyError?: { message: string } | null;
  session?: { access_token: string; refresh_token: string; user?: { id: string } } | null;
  listUsers?: { users: { id: string; email?: string }[] };
  profileRoles?: string[] | null;
}): GraphQLContext {
  const signInWithOtp = vi.fn().mockResolvedValue({ error: overrides?.signInError ?? null });
  const verifyOtp = vi.fn().mockResolvedValue({
    data: {
      session: overrides?.session ?? {
        access_token: 'access',
        refresh_token: 'refresh',
        user: { id: 'u1' },
      },
      user: { id: 'u1' },
    },
    error: overrides?.verifyError ?? null,
  });
  const refreshSession = vi.fn().mockResolvedValue({
    data: {
      session: {
        access_token: 'access2',
        refresh_token: 'refresh2',
      },
    },
    error: null,
  });
  const listUsers = vi.fn().mockResolvedValue({
    data: overrides?.listUsers ?? { users: [] },
    error: null,
  });
  const maybeSingle = vi.fn().mockResolvedValue({
    data: overrides?.profileRoles ? { roles: overrides.profileRoles } : null,
    error: null,
  });

  return {
    connectors: {
      supabase: {
        auth: {
          signInWithOtp,
          verifyOtp,
          refreshSession,
          admin: { listUsers },
        },
        from: () => ({
          select: () => ({
            eq: () => ({ maybeSingle }),
          }),
        }),
      },
      supabaseUser: null,
    },
    accessToken: null,
    profile: null,
    loaders: {},
  } as unknown as GraphQLContext;
}

describe('AuthModel', () => {
  it('rejects invalid email on sendMagicLink', async () => {
    const ctx = mockContext();
    const result = await AuthModel.sendMagicLink(ctx, 'invalid', undefined);
    expect(result.success).toBe(false);
  });

  it('sends OTP for athlete audience when email is new', async () => {
    const ctx = mockContext();
    const result = await AuthModel.sendMagicLink(ctx, 'athlete@example.com', undefined, 'ATHLETE');
    expect(result.success).toBe(true);
    expect(ctx.connectors.supabase.auth.signInWithOtp).toHaveBeenCalled();
  });

  it('rejects admin magic link when no account exists', async () => {
    const ctx = mockContext({ listUsers: { users: [] } });
    const result = await AuthModel.sendMagicLink(ctx, 'admin@example.com', undefined, 'ADMIN');
    expect(result.success).toBe(false);
    expect(result.message).toMatch(/No account exists/);
  });

  it('rejects admin magic link when profile is athlete-only', async () => {
    const ctx = mockContext({
      listUsers: { users: [{ id: 'u1', email: 'admin@example.com' }] },
      profileRoles: ['athlete'],
    });
    const result = await AuthModel.sendMagicLink(ctx, 'admin@example.com', undefined, 'ADMIN');
    expect(result.success).toBe(false);
    expect(result.message).toMatch(/administrator access/);
  });

  it('sends admin magic link when profile has admin role', async () => {
    const ctx = mockContext({
      listUsers: { users: [{ id: 'u1', email: 'admin@example.com' }] },
      profileRoles: ['admin'],
    });
    const result = await AuthModel.sendMagicLink(ctx, 'admin@example.com', undefined, 'ADMIN');
    expect(result.success).toBe(true);
  });

  it('refreshSession requires a token', async () => {
    const ctx = mockContext();
    const result = await AuthModel.refreshSession(ctx, '  ');
    expect(result.success).toBe(false);
  });
});
