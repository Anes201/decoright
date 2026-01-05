
import { createClient } from '@supabase/supabase-js'

// Supports EXPO (Mobile), NEXT (Web), and standard Node process.env
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || ''
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY || process.env.SUPABASE_KEY || ''

if (!supabaseUrl || !supabaseKey) {
    console.warn('Supabase URL or Key is missing. Check your .env setup.')
}

export const supabase = createClient(supabaseUrl, supabaseKey)
