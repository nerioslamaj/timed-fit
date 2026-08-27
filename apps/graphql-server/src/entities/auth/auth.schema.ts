/** Auth entity: ProfileRole, @auth directive, and auth result types. */
export const authSchema = `#graphql
"""Application role stored on a profile; a profile may have multiple roles."""
enum ProfileRole {
  ADMIN
  ATHLETE
}

"""Restricts a type or field to callers who have at least one of the listed roles."""
directive @auth(
  """Roles allowed to access this type or field."""
  roles: [ProfileRole!]!
) on OBJECT | FIELD_DEFINITION

"""Result of requesting a magic-link email for passwordless sign-in."""
type SendMagicLinkResult {
  """True when the magic-link email was accepted for delivery."""
  success: Boolean!
  """Optional human-readable status or error message."""
  message: String
}

"""Result of verifying an email OTP; includes session tokens on success."""
type VerifyOtpResult {
  """True when the OTP was valid and a session was created."""
  success: Boolean!
  """Optional human-readable status or error message."""
  message: String
  """Short-lived access token for authenticated GraphQL requests."""
  accessToken: String
  """Long-lived refresh token used with refreshSession."""
  refreshToken: String
}

"""Result of refreshing the session. No auth required (uses refresh token in input)."""
type RefreshSessionResult {
  """True when new tokens were issued."""
  success: Boolean!
  """Optional human-readable status or error message."""
  message: String
  """New short-lived access token."""
  accessToken: String
  """New refresh token to store client-side."""
  refreshToken: String
}
`;
