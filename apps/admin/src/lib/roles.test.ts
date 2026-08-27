import { describe, it, expect } from 'vitest';
import { hasAdminRole } from './roles';

describe('hasAdminRole', () => {
  it('returns true for admin', () => {
    expect(hasAdminRole(['ADMIN'])).toBe(true);
  });

  it('returns true for dual-role users', () => {
    expect(hasAdminRole(['ATHLETE', 'ADMIN'])).toBe(true);
  });

  it('returns false for athlete-only', () => {
    expect(hasAdminRole(['ATHLETE'])).toBe(false);
  });
});
