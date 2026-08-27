import { gql } from '@apollo/client';

export const SEND_MAGIC_LINK = gql`
  mutation SendMagicLink($email: String!, $audience: ProfileRole, $redirectTo: String) {
    sendMagicLink(email: $email, audience: $audience, redirectTo: $redirectTo) {
      success
      message
    }
  }
`;

export const VERIFY_OTP = gql`
  mutation VerifyOtp($email: String!, $token: String!, $audience: ProfileRole) {
    verifyOtp(email: $email, token: $token, audience: $audience) {
      success
      message
      accessToken
      refreshToken
    }
  }
`;
