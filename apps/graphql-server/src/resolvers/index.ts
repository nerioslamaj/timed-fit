import { authResolvers } from '../entities/auth/auth.resolver';
import { profileResolvers } from '../entities/profile/profile.resolver';
import { adminResolvers } from '../entities/admin/admin.resolver';

export const resolvers = {
  Query: {
    health: () => 'ok',
    ...adminResolvers.Query,
    ...profileResolvers.Query,
  },
  Mutation: {
    ...authResolvers.Mutation,
  },
  Admin: {
    ...adminResolvers.Admin,
  },
};
