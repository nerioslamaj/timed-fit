import { createClient, createClientAsUser } from '@timed-fit/supabase-client';
import type { TypedSupabaseClient } from '@timed-fit/supabase-client';

/**
 * Supabase connector: admin (service role) and optional user-scoped clients.
 * All DB and auth access from resolvers/models goes through this connector (via context).
 *
 * Clients are created lazily so public operations (e.g. `Query.health`) work without
 * Supabase env vars — ECS ALB and local smoke checks should not require a linked project.
 */
export function createSupabaseConnector(accessToken: string | null): {
  supabase: TypedSupabaseClient;
  supabaseUser: TypedSupabaseClient | null;
} {
  let admin: TypedSupabaseClient | undefined;
  let user: TypedSupabaseClient | null | undefined;

  return {
    get supabase() {
      if (!admin) admin = createClient();
      return admin;
    },
    get supabaseUser() {
      if (!accessToken) return null;
      if (user === undefined) {
        user = createClientAsUser(accessToken);
      }
      return user;
    },
  };
}
