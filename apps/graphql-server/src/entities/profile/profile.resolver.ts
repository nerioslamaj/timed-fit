import type { GraphQLContext } from '../../context';
import { ProfileModel } from './profile.model';

export const profileResolvers = {
  Query: {
    me: (_: unknown, __: unknown, context: GraphQLContext) =>
      ProfileModel.getCurrentUserProfile(context),
  },
};
