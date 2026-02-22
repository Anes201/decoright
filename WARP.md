# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

DecoRight is a service request platform for interior design services. It's a lightweight mobile + web app using Flutter with Supabase backend. The platform facilitates early discussions between customers and the design agency—no payments, contracts, or heavy workflows on-platform.

**Core Users**: Customers (submit requests, chat) and Admins (manage requests, respond to chat).

**Repository Structure**:
- `decoright-flutter/`: Flutter application (mobile/web frontend)
- `decoright-supabase/`: Supabase configuration and migrations

## Key Architecture

The system follows a **client-server-less pattern** where Flutter communicates directly with Supabase (PostgreSQL, Auth, Realtime, Storage).

**Key Decision**: No separate backend server. All business logic lives in the Flutter app or Supabase (via RLS policies and triggers). Data access flows: UI → Repository → Supabase SDK → Database with RLS enforcement.

**State Management**: GetX for reactive UI and dependency injection. Keep business logic in `GetxController` classes, UI in views.

**Authentication**: Supabase Auth with email/password and OTP flows. User profiles extend `auth.users` with role-based access control (customer vs admin) enforced at the database layer via RLS.

**Data Models**: Typed schemas with custom PostgreSQL enums:
- `user_role`: 'customer' or 'admin'
- `request_status`: 'Submitted', 'Under Review', 'Waiting for Client Info', 'Approved', 'In Progress', 'Completed', 'Rejected'

**Real-time Chat**: Supabase Realtime subscriptions for instant message delivery.

**File Storage**: S3-compatible buckets—public for portfolio, private for request attachments.

## Common Development Commands

**Frontend (Flutter)**:
```bash
cd decoright-flutter
flutter pub get              # Install dependencies
flutter analyze              # Run static analysis + linting
flutter test                 # Run all unit/widget tests
flutter test test/widget_test.dart  # Run a single test file
flutter run -d <device>     # Run on specific device/emulator
flutter run --web           # Run web version locally
```

**Backend (Supabase)**:
Execute SQL migrations in the Supabase SQL Editor:
- `supabase_schema.sql`: Main schema and RLS policies
- `migration_*.sql`: Incremental changes (run in order by date)

**Code Quality**:
```bash
cd decoright-flutter
dart fix --apply            # Auto-fix lint issues
```

## Feature-Based Structure

Features are organized in `lib/features/`:
- `authentication/`: Auth flows (login, signup, profile completion) using OTP
- `requests/`: Service request creation and management
- `chat/`: Real-time messaging per request (tied to Supabase Realtime)
- `portfolio/`: Gallery display (public/authenticated visibility)
- `personalization/`: User profile and preferences

Within each feature:
- `controllers/`: GetX business logic
- `screens/`: UI views
- `models/`: Data structures

**Important**: Features follow GetX conventions. Controllers are singletons (`GetxController`) instantiated via `Get.put()` in bindings or lazy-loaded. Avoid direct controller instantiation in views.

## Development Rules & Standards

**State Management**:
- Use `Rx<T>` for observable state (e.g., `final isLoading = false.obs`)
- Use `Obx(() => ...)` for reactive widgets
- Never store UI state in non-observable variables
- Preference: Dependency injection via `Get.find<Controller>()` or `Get.put()`

**Null Safety**: Strictly enforced. No `dynamic` unless absolutely necessary. Strong typing required.

**Async/Await**: Prefer `async/await` over raw `.then()` chains. Error handling must be explicit (try-catch).

**Code Linting**: Must follow `flutter_lints`. Fix all warnings before committing.

**Naming & Conventions**:
- Classes: PascalCase
- Variables/methods: camelCase
- Constants: lowerCamelCase
- Private members: prefix with `_`
- File names: snake_case

**Responsive Design**: Mobile-first, but compatible with web/desktop. Use `ResponsiveWidget` or conditional sizing based on device width.

**UI/UX**:
- Follow Material Design 3
- Use `shimmer` for loading states
- Use `lottie` for engaging animations sparingly
- Ensure accessibility (semantic widgets, proper contrast)

## Supabase Integration

**Direct Access via Supabase SDK**:
All data access is through the `SupabaseClient`. The Flutter app is initialized in `main.dart` via `SupabaseConfig.initialize()`, which loads credentials from `.env`.

**RLS (Row Level Security)**: ALWAYS enabled. Database policies enforce:
- Customers see only their own data
- Admins see all data
- Unauthenticated users see limited portfolio items

**Key Tables & RLS**:
- `profiles`: Extended user data (role, phone, full_name)
- `service_requests`: Customer requests with admin-only status updates
- `messages`: Chat tied to requests—only participants + admins can access
- `portfolio_items`: Gallery with `is_public_guest` flag controlling visibility

**Migrations**: Incremental SQL files in `decoright-supabase/`. Always review and test migrations before deployment. Never modify deployed schema directly.

**File Uploads**: Use storage buckets with appropriate RLS policies. Portfolio files are public; request attachments are private.

## Service Layer Pattern

Data access uses repositories/services (e.g., `AuthService`, `RequestService`) that wrap Supabase SDK calls. This decouples the UI from Supabase details and enables easier testing.

**Example Pattern**:
```
Widget → Controller → Repository/Service → Supabase SDK → Database
```

Services handle:
- Error mapping (Supabase exceptions → user-friendly messages)
- Data transformation (raw database rows → typed models)
- Caching or local state (if needed)

## Important Notes

**Do NOT**:
- Use `Navigator.push` directly; use `Get.toNamed()` or `Get.to()`
- Introduce new state management libraries (Provider, Bloc, Riverpod); stick to GetX
- Create separate backend middleware; use Supabase edge functions if custom logic is needed
- Add features outside MVP scope (payments, scheduling, notifications)
- Hardcode Supabase credentials; use `.env` file loaded via `flutter_dotenv`

**Do**:
- Read `decoright_project_specifications.md` for product boundaries
- Adhere to `PROJECT_RULES.md` for tech stack constraints
- Follow `git_conventions.md` for commit messages (Conventional Commits) and branch naming
- Review RLS policies when adding new tables
- Test on both mobile and web platforms before committing

## Git & Collaboration

**Conventional Commits**: Use types (`feat`, `fix`, `docs`, `refactor`, `chore`, etc.). Examples: `feat(auth): add OTP verification`, `fix(chat): resolve message ordering bug`.

**Branch Naming**: `<type>/<issue-number>-<description>` (e.g., `feature/123-add-chat-notifications`).

**When committing**, include the co-author line:
```
Co-Authored-By: Warp <agent@warp.dev>
```

## Testing

Unit and widget tests live in `test/`. Use:
```bash
flutter test                              # Run all tests
flutter test --coverage                   # Generate coverage report
flutter test test/specific_test.dart      # Run single file
```

Mocking Supabase is supported via libraries like `mocktail`. Controllers should be tested independently of Supabase by mocking services.

## Debugging & Logging

Use the project logger (`TLoggerHelper` from `lib/utils/logging/logger.dart`) instead of `print()`. It supports different log levels and integrates with the logging system.

Example:
```dart
TLoggerHelper.debug('User authenticated');
TLoggerHelper.error('Failed to fetch requests', error);
```

## Helpful Files to Review

- `decoright_project_specifications.md`: Product requirements and boundaries
- `ARCHITECTURE.md`: System design and data flow
- `PROJECT_RULES.md`: Tech stack constraints and coding standards
- `git_conventions.md`: Git workflow and commit message format
- `AGENTS.md`: Meta-rules for AI agents (read first)
