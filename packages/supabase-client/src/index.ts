import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './generated/database.types';

export type { SupabaseClient };
export type { Database };
export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Create a Supabase client for server-side use (e.g. GraphQL server).
 * Pass SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) from env.
 */
export function createClient(
  url: string = process.env.SUPABASE_URL ?? '',
  key: string = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? '',
): TypedSupabaseClient {
  return createSupabaseClient<Database>(url, key);
}

/**
 * Create a Supabase client that runs as the given user (anon key + JWT).
 * Use for RLS-scoped operations; Supabase will treat requests as auth.uid() = user from JWT.
 */
export function createClientAsUser(accessToken: string): TypedSupabaseClient {
  const url = process.env.SUPABASE_URL ?? '';
  const anonKey = process.env.SUPABASE_ANON_KEY ?? '';
  return createSupabaseClient<Database>(url, anonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
