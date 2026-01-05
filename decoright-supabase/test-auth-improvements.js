import 'dotenv/config';
import { signIn } from './authService.js';
import { supabase } from './supabaseClient.js';

console.log('--- Testing Auth Improvements ---\n');

async function testAuthImprovements() {
    try {
        // 1. Test password reset (will send email)
        console.log('1. Testing password reset for test@test.com...');
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
            'test@test.com',
            {
                redirectTo: 'http://localhost:5173/reset-password', // Example redirect
            }
        );

        if (resetError) {
            console.error('❌ Password reset failed:', resetError.message);
        } else {
            console.log('✅ Password reset email sent successfully!');
            console.log('   Check test@test.com inbox for reset link');
        }

        // 2. Test sign in
        console.log('\n2. Testing sign in...');
        const { data: authData, error: signInError } = await signIn('test@test.com', 'test');

        if (signInError) {
            console.error('❌ Sign in failed:', signInError.message);
            return;
        }
        console.log('✅ Sign in successful');
        console.log('   User:', authData.user.email);

        // 3. Test sign out
        console.log('\n3. Testing sign out...');
        const { error: signOutError } = await supabase.auth.signOut();

        if (signOutError) {
            console.error('❌ Sign out failed:', signOutError.message);
        } else {
            console.log('✅ Sign out successful');
        }

        // 4. Verify sign out
        console.log('\n4. Verifying session cleared...');
        const { data: sessionData } = await supabase.auth.getSession();

        if (sessionData.session === null) {
            console.log('✅ Session cleared - user is logged out');
        } else {
            console.log('❌ Session still exists');
        }

        console.log('\n--- ✅ Auth Tests Complete! ---');
        console.log('\n🎯 Ready to test in Flutter:');
        console.log('   1. Forgot Password - sends reset email');
        console.log('   2. Logout - clears session and returns to login');

    } catch (error) {
        console.error('\n❌ Unexpected error:', error);
    }
}

testAuthImprovements();
