import 'dotenv/config';
import { signIn } from './authService.js';
import { createServiceRequest, getMyRequests } from './requestService.js';
import { sendMessage, getMessages } from './chatService.js';

console.log('--- Testing Backend with Real Account ---\n');

async function testBackend() {
    try {
        // 1. Sign in with real account
        console.log('1. Signing in with test@test.com...');
        const { data: authData, error: authError } = await signIn('test@test.com', 'test');

        if (authError) {
            console.error('❌ Sign in failed:', authError.message);
            return;
        }
        console.log('✅ Signed in successfully');
        console.log('   User ID:', authData.user.id);
        console.log('   Email:', authData.user.email);

        // 2. Create a service request
        console.log('\n2. Creating service request...');
        const { data: request, error: requestError } = await createServiceRequest(
            'Interior Design',
            'Testing chat integration - Need help with living room design'
        );

        if (requestError) {
            console.error('❌ Request creation failed:', requestError.message);
            return;
        }
        console.log('✅ Request created successfully');
        console.log('   Request ID:', request.id);
        console.log('   Status:', request.status);

        // 3. Send a test message
        console.log('\n3. Sending test message...');
        const { data: message, error: messageError } = await sendMessage(
            request.id,
            'Hello! This is a test message from backend.'
        );

        if (messageError) {
            console.error('❌ Message send failed:', messageError.message);
            return;
        }
        console.log('✅ Message sent successfully');
        console.log('   Message ID:', message.id);
        console.log('   Content:', message.content);

        // 4. Retrieve messages
        console.log('\n4. Retrieving messages...');
        const { data: messages, error: messagesError } = await getMessages(request.id);

        if (messagesError) {
            console.error('❌ Message retrieval failed:', messagesError.message);
            return;
        }
        console.log('✅ Messages retrieved successfully');
        console.log('   Total messages:', messages.length);
        messages.forEach((msg, i) => {
            console.log(`   [${i + 1}] ${msg.content}`);
        });

        // 5. Get all requests
        console.log('\n5. Getting all user requests...');
        const { data: allRequests, error: allRequestsError } = await getMyRequests();

        if (allRequestsError) {
            console.error('❌ Get requests failed:', allRequestsError.message);
            return;
        }
        console.log('✅ Requests retrieved successfully');
        console.log('   Total requests:', allRequests.length);
        allRequests.slice(0, 3).forEach((req, i) => {
            console.log(`   [${i + 1}] ${req.service_type} - ${req.status}`);
        });

        console.log('\n--- ✅ All Backend Tests Passed! ---');
        console.log('\n📱 NEXT STEP: Run "flutter run" to test the UI');
        console.log('   The Flutter app can now:');
        console.log('   - Sign in with test@test.com / test');
        console.log('   - View service requests');
        console.log('   - Open chat for request ID:', request.id);
        console.log('   - Send/receive messages in realtime');

    } catch (error) {
        console.error('\n❌ Unexpected error:', error);
    }
}

testBackend();
