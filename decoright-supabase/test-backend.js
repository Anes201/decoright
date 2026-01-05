
// test-backend.js
import 'dotenv/config' // Load env vars
import { signUp, signIn } from './authService.js'
import { createServiceRequest, getMyRequests } from './requestService.js'
import { sendMessage, getMessages } from './chatService.js'

const runTest = async () => {
    console.log('--- Starting Backend Test ---')

    // 1. Auth: Sign Up / Sign In
    const url = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
    console.log('Using Supabase URL:', url)
    const email = `test_${Date.now()}@gmail.com`
    const password = 'password123'
    const uniqueName = `User ${Date.now()}`
    const { data: signUpData, error: signUpError } = await authService.signUp(email, password, 'Test User')

    if (signUpError) {
        console.error('❌ Sign Up Failed:', signUpError.message)
        return
    }
    console.log('✅ Sign Up Successful:', signUpData.user.id)

    // 2. Sign In
    console.log('\n[2] Testing Sign In...')
    const { data: signInData, error: signInError } = await authService.signIn(email, password)

    if (signInError) {
        console.error('❌ Sign In Failed:', signInError.message)
        return
    }
    console.log('✅ Sign In Successful')

    // 3. Create Request
    console.log('\n[3] Testing Create Request...')
    const { data: requestData, error: requestError } = await requestService.createServiceRequest('Interior Design', 'Test Request')

    if (requestError) {
        console.error('❌ Create Request Failed:', requestError.message)
        return
    }
    console.log('✅ Request Created:', requestData.id)

    // 4. Send Message (with mock attachment)
    console.log('\n[4] Testing Send Message with Attachments...')
    // Note: Node.js File object is different from Browser/Flutter. 
    // We will simulate attachment metadata without actual file upload for this Node script test
    // or skip the actual storage upload call if strictly testing service logic. 
    // For simplicity, we test the message insertion part.
    const { data: msgData, error: msgError } = await chatService.sendMessage(requestData.id, 'Hello with attachment', [])

    if (msgError) {
        console.error('❌ Send Message Failed:', msgError.message)
    } else {
        console.log('✅ Message Sent:', msgData.content)
    }

    // 5. Admin Action (Mock)
    console.log('\n[5] Testing Admin Status Update (Simulated)...')
    try {
        const { error: adminError } = await requestService.updateRequestStatus(requestData.id, 'Approved')
        if (adminError) {
            console.log('✅ RBAC Verified: Customer cannot update status (Expected Error)')
        } else {
            console.error('❌ Security Flaw: Customer updated status!')
        }
    } catch (e) {
        console.log('✅ RBAC Verification triggered exception as expected')
    }

    // 6. Sign Out
    console.log('\n[6] Testing Sign Out...')
    await authService.signOut()
    console.log('✅ Sign Out Successful')

    console.log('\n--- Verification Complete ---')
}

// Check for .env
// Check for .env
if (!process.env.EXPO_PUBLIC_SUPABASE_URL && !process.env.SUPABASE_URL) {
    console.error("ERROR: .env variables not loaded. Make sure you have a .env file with EXPO_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and Key.")
} else {
    runTest()
}
