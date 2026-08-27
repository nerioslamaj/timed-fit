export type ProfileRole = 'ADMIN' | 'ATHLETE';

export function hasAdminRole(roles: readonly ProfileRole[] | undefined | null): boolean {
  return (roles ?? []).includes('ADMIN');
}
