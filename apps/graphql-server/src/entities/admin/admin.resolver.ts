import { AdminModel } from './admin.model';

export const adminResolvers = {
  Query: {
    admin: () => ({}),
  },
  Admin: {
    health: () => AdminModel.health(),
  },
};
