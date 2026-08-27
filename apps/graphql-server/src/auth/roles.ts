import type { GraphQLContext, ProfileRole } from '../context';
import { throwNotAuthorized } from '../errors';

/** Roles allowed to use the athlete mobile app API surface. */
export const MOBILE_ROLES = ['ATHLETE'] as const satisfies readonly ProfileRole[];

/** Roles allowed to use the admin CRM API surface. */
export const ADMIN_ROLES = ['ADMIN'] as const satisfies readonly ProfileRole[];

/** Roles that may call shared authenticated operations (e.g. `me`). */
export const AUTHENTICATED_ROLES = ['ATHLETE', 'ADMIN'] as const satisfies readonly ProfileRole[];

export function normalizeRoles(roles: string[] | null | undefined): ProfileRole[] {
  return ((roles ?? []) as string[]).map(
    (r) => (typeof r === 'string' ? r.toUpperCase() : r) as ProfileRole,
  );
}

/** Builds the GraphQL `@auth` directive string for SDL templates. */
export function authDirective(roles: readonly ProfileRole[]): string {
  return `@auth(roles: [${roles.join(', ')}])`;
}

/** Model-level role check; mirrors `@auth` behavior. */
export function requireRoles(
  context: GraphQLContext,
  roles: readonly ProfileRole[],
  message = 'Not authorized: insufficient roles',
): void {
  const profile = context.profile;
  if (!profile) {
    throwNotAuthorized('Not authorized: authentication required');
  }
  const allowed = new Set<ProfileRole>(roles);
  if (!profile.roles.some((r) => allowed.has(r))) {
    throwNotAuthorized(message);
  }
}

export function hasAnyRole(
  profileRoles: readonly ProfileRole[],
  required: readonly ProfileRole[],
): boolean {
  const allowed = new Set(required);
  return profileRoles.some((r) => allowed.has(r));
}
