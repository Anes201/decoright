# DecoRight Frontend Integration Guide

This guide details how to connect your Frontend (Flutter/React) to the Supabase Backend using the provided service modules.

## 1. Setup

### Dependencies
Ensure your project has the Supabase SDK:
```bash
npm install @supabase/supabase-js
```

### Configuration
1.  Copy the `authService.js`, `requestService.js`, `chatService.js`, `portfolioService.js`, and `supabaseClient.js` files into your project's `src/services` folder.
2.  Ensure your `.env` file contains:
    ```
    EXPO_PUBLIC_SUPABASE_URL=your_url
    EXPO_PUBLIC_SUPABASE_KEY=your_anon_key
    ```

## 2. Authentication Flow (`authService.js`)

**Sign Up:**
```javascript
import { signUp } from './services/authService';

const { data, error } = await signUp('customer@example.com', 'password123', 'John Doe');
if (error) console.error(error);
```

**Sign In:**
```javascript
import { signIn } from './services/authService';

const { data, error } = await signIn('customer@example.com', 'password123');
```

**Get Current User:**
```javascript
import { getCurrentUser, getUserProfile } from './services/authService';

const user = await getCurrentUser();
if (user) {
  const { data: profile } = await getUserProfile(user.id);
  console.log('Role:', profile.role); // 'customer' or 'admin'
}
```

## 3. Service Requests (`requestService.js`)

**Create Request:**
```javascript
import { createServiceRequest } from './services/requestService';

// Service Types: 'Interior Design', 'Fixed Design', 'Decor Consultation'
await createServiceRequest('Interior Design', 'I need a modern living room redesign.');
```

**Get My Requests:**
```javascript
import { getMyRequests } from './services/requestService';

const { data: requests } = await getMyRequests();
requests.forEach(req => console.log(req.status, req.service_type));
```

## 4. Chat & Realtime (`chatService.js`)

**Subscribe to Messages:**
Call this when entering a chat screen.
```javascript
import { subscribeToMessages } from './services/chatService';

const requestID = '...';

// Initial fetch
const { data: existingMessages } = await getMessages(requestID);
setMessages(existingMessages);

// Realtime subscription
const subscription = subscribeToMessages(requestID, (newMessage) => {
  setMessages(prev => [...prev, newMessage]);
});

// Cleanup when leaving screen
return () => subscription.unsubscribe();
```

**Send Message (with Attachments):**
```javascript
import { sendMessage } from './services/chatService';

const file = event.target.files[0]; // Browser File object or React Native asset
await sendMessage(requestID, 'Here is my floor plan', [file]);
```

## 5. Admin Features (`requestService.js`)

**Get All Requests:**
```javascript
import { getAllRequests } from './services/requestService';

// Only works if logged in user has role='admin'
const { data: allRequests } = await getAllRequests();
```

**Update Status:**
```javascript
import { updateRequestStatus } from './services/requestService';

await updateRequestStatus(requestID, 'In Progress');
```
