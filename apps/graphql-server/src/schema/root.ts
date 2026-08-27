import { AUTHENTICATED_ROLES, ADMIN_ROLES, authDirective } from '../auth/roles';

/** Root Query and Mutation types wiring entity fields. */
export const rootSchema = `#graphql
"""Root read operations for mobile and admin clients."""
type Query {
  """Liveness probe; returns a simple status string. Public."""
  health: String
  """Authenticated viewer's own profile."""
  me: Profile ${authDirective(AUTHENTICATED_ROLES)}
  """Admin CRM namespace entry point."""
  admin: Admin! ${authDirective(ADMIN_ROLES)}
}

"""Root write operations for mobile and admin clients."""
type Mutation {
  """Send a magic-link email for passwordless sign-in. Optional audience scopes the intended role."""
  sendMagicLink(email: String!, redirectTo: String, audience: ProfileRole): SendMagicLinkResult!
  """Verify a one-time password from email and return session tokens. Optional audience scopes the intended role."""
  verifyOtp(email: String!, token: String!, audience: ProfileRole): VerifyOtpResult!
  """Exchange a refresh token for a new access/refresh token pair. Public."""
  refreshSession(refreshToken: String!): RefreshSessionResult!
}
`;
