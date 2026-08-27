import { gql } from '@apollo/client';

export const SEND_MAGIC_LINK = gql`
  mutation SendMagicLink($email: String!, $audience: ProfileRole) {
    sendMagicLink(email: $email, audience: $audience) {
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
