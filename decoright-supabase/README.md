# DecoRight Supabase Backend

This repository contains the backend logic and Supabase client configuration for DecoRight.

## Setup

1.  Copy `.env.example` to `.env` and fill in your Supabase URL and Key.
2.  Install dependencies: `npm install`

## Database Schema

Run the `supabase_schema.sql` script in your Supabase SQL Editor to set up the tables and security policies.

## Usage

You can import the service modules to interact with the backend.

### Authentication
```javascript
import { signUp, signIn, signOut } from './authService'

// Sign Up
await signUp('email@example.com', 'password123', 'John Doe')

// Sign In
await signIn('email@example.com', 'password123')
```

### Service Requests
```javascript
import { createServiceRequest, getMyRequests } from './requestService'

// Create Request
await createServiceRequest('Interior Design', 'I need help with my living room.')

// Get History
const { data } = await getMyRequests()
```

### Chat (Real-time)
```javascript
import { sendMessage, subscribeToMessages } from './chatService'

// Subscribe
subscribeToMessages(requestId, (newMessage) => {
  console.log('New message:', newMessage)
})

// Send
sendMessage(requestId, 'Hello, are you available?')
```

### Portfolio
```javascript
import { getPortfolioItems } from './portfolioService'

const { data } = await getPortfolioItems()
```
