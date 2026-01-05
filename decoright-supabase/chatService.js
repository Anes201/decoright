
import { supabase } from './supabaseClient.js'

/**
 * Send a message in a request chat
 * @param {string} requestId
 * @param {string} content
 * @param {Array<File>} attachments - Optional array of File objects
 */
export const sendMessage = async (requestId, content, attachments = []) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: { message: 'Not authenticated' } }

    let uploadedAttachments = []

    // 1. Upload files if any
    if (attachments && attachments.length > 0) {
        for (const file of attachments) {
            const fileName = `${requestId}/${Date.now()}_${file.name}`
            const { data: uploadData, error: uploadError } = await supabase
                .storage
                .from('request-attachments')
                .upload(fileName, file)

            if (uploadError) {
                console.error('Error uploading file:', uploadError)
                continue // Skip failed uploads or handle error as needed
            }

            // Get public URL (though bucket is private, we store path or signed URL access often. 
            // For private buckets, we usually store the path and use download() or createSignedUrl() later.
            // Here we store metadata.)
            uploadedAttachments.push({
                name: file.name,
                path: uploadData.path,
                type: file.type,
                size: file.size
            })
        }
    }

    // 2. Insert Message
    const { data, error } = await supabase
        .from('messages')
        .insert([
            {
                request_id: requestId,
                sender_id: user.id,
                content: content,
                attachments: uploadedAttachments
            },
        ])
        .select()
        .single()

    return { data, error }
}

/**
 * Get messages for a request
 */
export const getMessages = async (requestId) => {
    const { data, error } = await supabase
        .from('messages')
        .select('*, profiles(full_name)') // Join to get sender name
        .eq('request_id', requestId)
        .order('created_at', { ascending: true })

    return { data, error }
}

/**
 * Subscribe to new messages for a request
 * @param {string} requestId
 * @param {function} onMessageReceived - Callback function
 */
export const subscribeToMessages = (requestId, onMessageReceived) => {
    console.log(`Subscribing to messages for request ${requestId}`)
    const subscription = supabase
        .channel(`request_chat:${requestId}`)
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `request_id=eq.${requestId}`,
            },
            (payload) => {
                // payload.new is the new message row
                onMessageReceived(payload.new)
            }
        )
        .subscribe()

    return subscription
}
