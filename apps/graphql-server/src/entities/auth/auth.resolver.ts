import type { GraphQLContext, ProfileRole } from '../../context';
import { AuthModel } from './auth.model';

export const authResolvers = {
  Mutation: {
    sendMagicLink: (
      _: unknown,
      {
        email,
        redirectTo,
        audience,
      }: {
        email: string;
        redirectTo?: string | null;
        audience?: ProfileRole | null;
      },
      context: GraphQLContext,
    ) => AuthModel.sendMagicLink(context, email, redirectTo, audience),

    verifyOtp: (
      _: unknown,
      {
        email,
        token,
        audience,
      }: { email: string; token: string; audience?: ProfileRole | null },
      context: GraphQLContext,
    ) => AuthModel.verifyOtp(context, email, token, audience),

    refreshSession: (
      _: unknown,
      { refreshToken }: { refreshToken: string },
      context: GraphQLContext,
    ) => AuthModel.refreshSession(context, refreshToken),
  },
};
