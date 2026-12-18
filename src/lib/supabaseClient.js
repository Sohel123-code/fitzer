import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Supabase is not configured. Set the project URL and publishable key in .env.local.',
  )
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

// Check provider availability before sending the browser to an external sign-in page.
export async function googleEnabled() {
  const result = await fetch(new URL('/auth/v1/settings', supabaseUrl), {
    headers: { apikey: supabasePublishableKey },
  })
  if (!result.ok) throw new Error('Could not check sign-in options.')
  const settings = await result.json()
  return settings.external?.google === true
}
