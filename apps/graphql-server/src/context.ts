import type { TypedSupabaseClient } from '@timed-fit/supabase-client';

export type ProfileRole = 'ADMIN' | 'ATHLETE';

/** Request-scoped DataLoaders. Add named loaders here as entities appear. */
export type GraphQLLoaders = Record<string, never>;

export interface GraphQLContext {
  connectors: {
    supabase: TypedSupabaseClient;
    supabaseUser: TypedSupabaseClient | null;
  };
  accessToken: string | null;
  /** Current user profile when authenticated; used by the @auth directive and models. */
  profile: { id: string; roles: ProfileRole[] } | null;
  loaders: GraphQLLoaders;
}
