export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

export function clampPageSize(first: number | null | undefined): number {
  if (first == null || Number.isNaN(first) || first <= 0) return DEFAULT_PAGE_SIZE;
  return Math.min(first, MAX_PAGE_SIZE);
}
