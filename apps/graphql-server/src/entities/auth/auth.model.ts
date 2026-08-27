import type { GraphQLContext, ProfileRole } from '../../context';
import { ADMIN_ROLES, MOBILE_ROLES, hasAnyRole, normalizeRoles } from '../../auth/roles';

const DEFAULT_REDIRECT = 'timed-fit://auth/callback';

const ADMIN_EMAIL_NOT_FOUND_MESSAGE =
  'No account exists for this email. Admin accounts must be created by your team; you cannot sign up here.';

const ADMIN_ACCESS_DENIED_MESSAGE =
  'This account does not have administrator access. Contact your team if you need access to this portal.';

const MOBILE_ACCESS_DENIED_MESSAGE =
  'This app is for athletes. Use the admin portal if you are an administrator.';

function domainFromEmail(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  const at = trimmed.indexOf('@');
  if (at === -1 || at === trimmed.length - 1) return null;
  return trimmed.slice(at + 1);
}

async function findAuthUserIdByEmail(
  context: GraphQLContext,
  email: string,
): Promise<string | null> {
  const normalized = email.trim().toLowerCase();
  let page = 1;
  const perPage = 100;

  for (let i = 0; i < 20; i++) {
    const { data, error } = await context.connectors.supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) return null;
    const users = data.users ?? [];
    const match = users.find((u) => u.email?.toLowerCase() === normalized);
    if (match?.id) return match.id;
    if (users.length < perPage) break;
    page += 1;
  }
  return null;
}

async function getProfileRolesByUserId(
  context: GraphQLContext,
  userId: string,
): Promise<ProfileRole[]> {
  const { data, error } = await context.connectors.supabase
    .from('profiles')
    .select('roles')
    .eq('id', userId)
    .maybeSingle();
  if (error || !data) return [];
  return normalizeRoles(data.roles);
}

function audienceDeniedMessage(audience: ProfileRole): string {
  if (audience === 'ADMIN') return ADMIN_ACCESS_DENIED_MESSAGE;
  return MOBILE_ACCESS_DENIED_MESSAGE;
}

function requiredRolesForAudience(audience: ProfileRole): readonly ProfileRole[] {
  if (audience === 'ADMIN') return ADMIN_ROLES;
  return MOBILE_ROLES;
}

async function assertEmailAllowedForAudience(
  context: GraphQLContext,
  email: string,
  audience: ProfileRole,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const userId = await findAuthUserIdByEmail(context, email);
  if (!userId) {
    if (audience === 'ATHLETE') {
      return { ok: true };
    }
    if (audience === 'ADMIN') {
      return { ok: false, message: ADMIN_EMAIL_NOT_FOUND_MESSAGE };
    }
    return { ok: false, message: audienceDeniedMessage(audience) };
  }
  const roles = await getProfileRolesByUserId(context, userId);
  if (!hasAnyRole(roles, requiredRolesForAudience(audience))) {
    return { ok: false, message: audienceDeniedMessage(audience) };
  }
  return { ok: true };
}

async function assertUserAllowedForAudience(
  context: GraphQLContext,
  userId: string,
  audience: ProfileRole,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const roles = await getProfileRolesByUserId(context, userId);
  if (!hasAnyRole(roles, requiredRolesForAudience(audience))) {
    return { ok: false, message: audienceDeniedMessage(audience) };
  }
  return { ok: true };
}

export const AuthModel = {
  async sendMagicLink(
    context: GraphQLContext,
    email: string,
    redirectTo: string | null | undefined,
    audience?: ProfileRole | null,
  ): Promise<{ success: boolean; message: string | null }> {
    const domain = domainFromEmail(email);
    if (!domain) {
      return {
        success: false,
        message: 'Please enter a valid email address.',
      };
    }
    if (audience) {
      const roleCheck = await assertEmailAllowedForAudience(context, email, audience);
      if (!roleCheck.ok) {
        return { success: false, message: roleCheck.message };
      }
    }
    const redirect = redirectTo ?? DEFAULT_REDIRECT;
    const { error } = await context.connectors.supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirect },
    });
    if (error) {
      return {
        success: false,
        message: 'Server error: Could not send magic link. Please try again.',
      };
    }
    return {
      success: true,
      message: 'Check your email for the sign-in link.',
    };
  },

  async verifyOtp(
    context: GraphQLContext,
    email: string,
    token: string,
    audience?: ProfileRole | null,
  ): Promise<{
    success: boolean;
    message: string | null;
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    const domain = domainFromEmail(email);
    if (!domain) {
      return {
        success: false,
        message: 'Please enter a valid email address.',
        accessToken: null,
        refreshToken: null,
      };
    }
    if (audience) {
      const roleCheck = await assertEmailAllowedForAudience(context, email, audience);
      if (!roleCheck.ok) {
        return {
          success: false,
          message: roleCheck.message,
          accessToken: null,
          refreshToken: null,
        };
      }
    }
    const { data, error } = await context.connectors.supabase.auth.verifyOtp({
      email,
      token: token.trim(),
      type: 'email',
    });
    if (error || !data.session) {
      return {
        success: false,
        message: error?.message ?? 'Invalid or expired code. Please try again.',
        accessToken: null,
        refreshToken: null,
      };
    }
    const userId = data.user?.id ?? data.session.user?.id;
    if (audience && userId) {
      const roleCheck = await assertUserAllowedForAudience(context, userId, audience);
      if (!roleCheck.ok) {
        return {
          success: false,
          message: roleCheck.message,
          accessToken: null,
          refreshToken: null,
        };
      }
    }
    return {
      success: true,
      message: null,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token ?? null,
    };
  },

  async refreshSession(
    context: GraphQLContext,
    refreshToken: string,
  ): Promise<{
    success: boolean;
    message: string | null;
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    const token = refreshToken?.trim();
    if (!token) {
      return {
        success: false,
        message: 'Refresh token is required.',
        accessToken: null,
        refreshToken: null,
      };
    }
    const { data, error } = await context.connectors.supabase.auth.refreshSession({
      refresh_token: token,
    });
    if (error || !data.session) {
      return {
        success: false,
        message: error?.message ?? 'Invalid or expired refresh token.',
        accessToken: null,
        refreshToken: null,
      };
    }
    return {
      success: true,
      message: null,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token ?? null,
    };
  },
};
