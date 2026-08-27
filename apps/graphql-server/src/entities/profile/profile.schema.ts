/** Profile entity: viewer identity for `me`. */
export const profileSchema = `#graphql
"""Athlete or admin user profile. Subscription status will be a field later, not a role."""
type Profile {
  """Stable profile id (matches auth user id)."""
  id: ID!
  """Account email address."""
  email: String!
  """Roles granted to this profile (ADMIN, ATHLETE)."""
  roles: [ProfileRole!]!
}
`;
