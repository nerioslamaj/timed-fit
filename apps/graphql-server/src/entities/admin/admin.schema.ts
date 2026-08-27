/** Admin CRM namespace (ADMIN role only). Extend with CRM entities here. */
export const adminSchema = `#graphql
"""Admin CRM namespace root; nest admin-only fields under this type."""
type Admin @auth(roles: [ADMIN]) {
  """Liveness probe for the admin namespace."""
  health: String!
}
`;
