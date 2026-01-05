
import { supabase } from './supabaseClient.js'

/**
 * Sign Up a new customer
 */
export const signUp = async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
            },
        },
    })
    return { data, error }
}

/**
 * Sign In
 */
export const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })
    return { data, error }
}

/**
 * Sign Out
 */
export const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
}

/**
 * Get Current User
 */
export const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
}

/**
 * Get User Profile (from public.profiles)
 */
export const getUserProfile = async (userId) => {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
    return { data, error }
}
