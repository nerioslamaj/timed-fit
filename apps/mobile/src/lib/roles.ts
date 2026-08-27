export type ProfileRole = 'ADMIN' | 'ATHLETE';

/** Mobile app is for athletes (and users who also have ADMIN). */
export function hasAthleteRole(roles: readonly ProfileRole[] | undefined | null): boolean {
  return (roles ?? []).includes('ATHLETE');
}
