import { authSchema } from '../entities/auth/auth.schema';
import { profileSchema } from '../entities/profile/profile.schema';
import { adminSchema } from '../entities/admin/admin.schema';
import { rootSchema } from './root';
import { paginationSchema } from './pagination';

/** Merged GraphQL type definitions (entity schemas + root). */
export const typeDefs = [paginationSchema, authSchema, profileSchema, adminSchema, rootSchema].join(
  '\n',
);
