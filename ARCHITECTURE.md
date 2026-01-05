# System Architecture

## Overview
DecoRight operates on a **Client-Server-less** architecture using Supabase as a Backend-as-a-Service (BaaS).

```mermaid
graph TD
    User[User (Mobile/Web)] -->|HTTPS| FlutterApp[Flutter Application]
    FlutterApp -->|Supabase SDK| Supabase[Supabase Project]
    
    subgraph Supabase
        Auth[GoTrue Auth]
        DB[(PostgreSQL)]
        Realtime[Realtime Engine]
        Storage[S3 Component]
    end
    
    FlutterApp -->|GetX| State[App State]
```

## Components

### 1. Frontend (Flutter)
- **Pattern**: MVC/MVVM hybrid using GetX.
- **Responsibility**: strictly UI rendering and business logic orchestration.
- **Data Access**: Repositories interact directly with `SupabaseClient`.

### 2. Backend (Supabase)
- **Database**: PostgreSQL with strict typed schemas.
- **Authentication**: Native Supabase Auth (Email/Password).
- **Security**: Row Level Security (RLS) policies enforce data access at the database layer. 
    - *Example*: Users can only see their own requests. Admins can see all.
- **Realtime**: Used for Chat features to push new messages instantly.
- **Storage**: Buckets for Portfolio images and Request attachments.

## Data Flow
1. **User Action** (e.g., "Submit Request") -> `ViewController`
2. `ViewController` calls `RequestService`.
3. `RequestService` calls `Supabase.client.from('requests').insert(...)`.
4. **Supabase** checks RLS -> Commits to DB.
5. **Realtime** (if subscribed) notifies listeners.

## Key Decisions
- **No Middleware**: We do not use a separate Node.js/Python server. All logic resides in the App or Supabase (Triggers/Edge Functions).
- **Single Repo (Monorepo-ish)**: Flattened structure for ease of AI context.
