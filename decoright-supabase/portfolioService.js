
import { supabase } from './supabaseClient.js'

/**
 * Get portfolio items
 * @param {boolean} isGuest - If true, might filter differently (handled by RLS mainly)
 */
export const getPortfolioItems = async () => {
    // RLS will handle visibility based on authentication status automatically
    const { data, error } = await supabase
        .from('portfolio_items')
        .select('*')
        .order('created_at', { ascending: false })

    return { data, error }
}

/**
 * Upload portfolio item (Admin only - protected by RLS)
 */
export const uploadPortfolioItem = async (title, description, file, mediaType) => {
    // 1. Upload file to storage
    const fileName = `${Date.now()}_${file.name}`
    const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from('portfolio-media')
        .upload(fileName, file)

    if (uploadError) return { error: uploadError }

    // 2. Get Public URL
    const { data: { publicUrl } } = supabase
        .storage
        .from('portfolio-media')
        .getPublicUrl(fileName)

    // 3. Insert record into DB
    const { data, error } = await supabase
        .from('portfolio_items')
        .insert([
            {
                title,
                description,
                media_url: publicUrl,
                media_type: mediaType,
                is_public_guest: true // Default to true or pass as arg
            }
        ])
        .select()
        .single()

    return { data, error }
}
