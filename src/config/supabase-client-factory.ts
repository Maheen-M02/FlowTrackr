/**
 * Supabase Client Factory
 * 
 * Simple factory pattern to create Supabase clients on-demand.
 * This avoids singleton issues with tsx runtime and ensures fresh clients.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from './env';

/**
 * Create a new Supabase client instance
 * Uses service role key to bypass RLS
 */
export function createSupabaseClient(): SupabaseClient {
  return createClient(config.supabase.url, config.supabase.serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    db: {
      schema: 'public',
    },
  });
}

/**
 * Get a Supabase client instance
 * Alias for createSupabaseClient for consistency with existing code
 */
export function getSupabaseClient(): SupabaseClient {
  return createSupabaseClient();
}
