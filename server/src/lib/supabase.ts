import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from '../config/env.js'

const authOptions = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }

/** Shared client, used only to verify access tokens. */
export const supabaseAuth = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: authOptions })

/**
 * A client that sends the caller's access token with every query, so Postgres
 * evaluates row level security as that user. The API never holds more rights
 * than the person making the request.
 */
export function createUserClient(accessToken: string): SupabaseClient {
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: authOptions,
    global: { headers: { Authorization: `Bearer ${accessToken}` } }
  })
}
