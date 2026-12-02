import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

// Placeholders keep the app renderable so it can show a setup hint instead of a blank page.
export const supabase = createClient(url || 'http://localhost:54321', anonKey || 'missing-anon-key')
