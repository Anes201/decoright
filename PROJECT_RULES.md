# Project Rules & Technical Constraints

## 1. Technology Stack
- **Framework**: Flutter (v3.10+)
- **Language**: Dart
- **Backend**: Supabase (PostgreSQL, Auth, Realtime, Storage)
- **State Management**: GetX
- **Styling**: Flutter Material 3

## 2. Dependencies (Core)
- `get`: State management and route management.
- `supabase_flutter`: Backend integration.
- `flutter_localizations`: I18n support.
- `flutter_lints`: Code analysis.
- `logger`: Logging.
- `intl`: Date/number formatting.
- `connectivity_plus`: Network status.
- `image_picker` / `file_picker`: Media handling.

## 3. Coding Standards
### General
- **Linting**: Strictly adhere to `flutter_lints`. Fix all warnings.
- **Async/Await**: Prefer `async/await` over raw `Future` callbacks.
- **Type Safety**: Avoid `dynamic` unless absolutely necessary. Use strong typing.
- **Null Safety**: Strictly enforce null safety.

### State Management (GetX)
- Use `GetxController` for business logic.
- Use `Obx(() => ...)` for reactive UI updates.
- Keep UI logic (`View`) separate from Business logic (`Controller`).
- Dependency Injection: Use `Get.put()` or `Get.lazyPut()` for bindings.

### Project Structure
- `lib/features/`: Feature-based organization (e.g., `auth`, `requests`, `chat`).
- `lib/utils/`: Shared utilities and helpers.
- `lib/common/`: Reusable UI widgets.

## 4. Supabase Guidelines
- **RLS (Row Level Security)**: ALWAYS enable RLS on tables.
- **Direct Access**: The Flutter app communicates directly with Supabase. Do not create a separate middleware server unless specified.
- **types**: detailed types are preferred.

## 5. UI/UX
- Follow standard Material Design 3 guidelines.
- Ensure responsive design (mobile-first, but compatible with web/desktop).
- Use `shimmer` for loading states.
- Use `lottie` for engaging animations where appropriate.
