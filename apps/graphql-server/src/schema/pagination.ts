/** Shared pagination types (Relay Connection spec). */
export const paginationSchema = `#graphql
"""Relay connection page metadata for cursor-based pagination."""
type PageInfo {
  """True when another page exists after the current edges."""
  hasNextPage: Boolean!
  """True when another page exists before the current edges."""
  hasPreviousPage: Boolean!
  """Cursor of the first edge in this page, if any."""
  startCursor: String
  """Cursor of the last edge in this page, if any."""
  endCursor: String
}
`;
