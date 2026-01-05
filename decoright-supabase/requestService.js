
import { supabase } from './supabaseClient.js'

/**
 * Create a new service request
 * @param {string} serviceType - 'Interior Design' | 'Fixed Design' | 'Decor Consultation'
 * @param {string} description
 */
export const createServiceRequest = async (serviceType, description) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: { message: 'Not authenticated' } }

    const { data, error } = await supabase
        .from('service_requests')
        .insert([
            {
                user_id: user.id,
                service_type: serviceType,
                description: description,
                status: 'Submitted'
            },
        ])
        .select()
        .single()

    return { data, error }
}

/**
 * Get requests for the current user
 */
export const getMyRequests = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: { message: 'Not authenticated' } }

    const { data, error } = await supabase
        .from('service_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    return { data, error }
}

/**
 * Get request by ID (if owner or admin)
 */
export const getRequestById = async (requestId) => {
    const { data, error } = await supabase
        .from('service_requests')
        .select('*, profiles(full_name, role)')
        .eq('id', requestId)
        .single()

    return { data, error }
}

/**
 * [ADMIN] Get all service requests
 */
export const getAllRequests = async () => {
    const { data, error } = await supabase
        .from('service_requests')
        .select('*, profiles(full_name)')
        .order('created_at', { ascending: false })

    return { data, error }
}

/**
 * [ADMIN] Update service request status
 * @param {string} requestId
 * @param {string} status - 'Submitted' | 'Under Review' | 'Waiting for Client Info' | 'Approved' | 'In Progress' | 'Completed' | 'Rejected'
 */
export const updateRequestStatus = async (requestId, status) => {
    const { data, error } = await supabase
        .from('service_requests')
        .update({ status: status, updated_at: new Date() })
        .eq('id', requestId)
        .select()
        .single()

    return { data, error }
}
