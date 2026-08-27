import { describe, it, expect } from 'vitest';
import { hasAthleteRole } from './roles';

describe('hasAthleteRole', () => {
  it('returns true for athlete', () => {
    expect(hasAthleteRole(['ATHLETE'])).toBe(true);
  });

  it('returns true for dual-role users', () => {
    expect(hasAthleteRole(['ATHLETE', 'ADMIN'])).toBe(true);
  });

  it('returns false for admin-only', () => {
    expect(hasAthleteRole(['ADMIN'])).toBe(false);
  });

  it('returns false for empty', () => {
    expect(hasAthleteRole([])).toBe(false);
    expect(hasAthleteRole(null)).toBe(false);
  });
});
