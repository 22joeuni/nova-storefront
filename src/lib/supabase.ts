import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * The public half of the database connection. Both values ship inside the
 * client bundle by design: the anon key can only read, because every write
 * policy checks the signed-in user against the `editors` table.
 *
 * Set them at build time:
 *   VITE_SUPABASE_URL=https://xxxx.supabase.co
 *   VITE_SUPABASE_ANON_KEY=eyJ...
 *
 * With neither set the site runs from the bundled catalogue, exactly as before.
 */
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()

export const supabaseUrl = url ?? ''
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // The single-file build routes on the hash, so never let the auth
        // client read (or rewrite) the URL fragment.
        detectSessionInUrl: false,
      },
    })
  : null

export const IMAGE_BUCKET = 'product-images'
