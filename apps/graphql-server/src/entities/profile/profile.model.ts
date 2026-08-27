import type { GraphQLContext, ProfileRole } from '../../context';
import { normalizeRoles } from '../../auth/roles';

export type Profile = {
  id: string;
  email: string;
  roles: ProfileRole[];
};

export const ProfileModel = {
  async getCurrentUserProfile(context: GraphQLContext): Promise<Profile | null> {
    const supabaseUser = context.connectors.supabaseUser;
    if (!supabaseUser) return null;
    const { data, error } = await supabaseUser.from('profiles').select('id, roles').single();
    if (error || !data) return null;
    const userData = await supabaseUser.auth.getUser();
    const email = userData.data.user?.email ?? '';
    return {
      id: data.id,
      email,
      roles: normalizeRoles(data.roles),
    };
  },
};
