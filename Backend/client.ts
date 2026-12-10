import { createClient } from '@supabase/supabase-js'

export function createSupabaseClient() {
    return createClient(
        process.env.SUPABASE_SECRET_KEY!
    )
}