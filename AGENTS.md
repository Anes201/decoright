# AGENTS.md - Context & Guidelines for AI Assistants

> **READ THIS FIRST**: This file defines the "meta-rules" for all AI agents (Cursor, Gemini, Qwen, etc.) working on the `DecoRight` project.

## 1. Project Identity
- **Name**: DecoRight
- **Type**: Service Request Platform (Not a marketplace).
- **Goal**: Facilitate interior design service requests between Clients and the Agency.
- **Core Loop**:
    1. User browses Portfolio/Services.
    2. User requests a service (with docs/images).
    3. Admin reviews request.
    4. Chat opens for negotiation.
- **Constraints**: No payments, no contracts on-platform.

## 2. Agent Collaboration Protocol
To avoid conflicts and hallucinations:
1.  **Single Source of Truth**:
    - Project Specs: [`decoright_project_specifications.md`](./decoright_project_specifications.md)
    - Technical Rules: [`PROJECT_RULES.md`](./PROJECT_RULES.md)
    - Architecture: [`ARCHITECTURE.md`](./ARCHITECTURE.md)
2.  **File Modification**:
    - **Check existence**: Before creating a file, check if it exists or if a similar one exists.
    - **Read first**: Read `PROJECT_RULES.md` before writing code to ensure you use the correct libraries (e.g., GetX, Supabase).
3.  **Scope Adherence**:
    - DO NOT add features (e.g., Stripe integration, User-to-User chat) unless explicitly asked.
    - Stick to the MVP boundaries defined in specifications.

## 3. Directory Structure Awareness
- **Root**: `/home/atheer/dev/decoright/`
- **Mobile/Web App**: `decoright-flutter/` (Start here for UI/Logic)
- **Backend Config**: `decoright-supabase/` (Migrations, Edge Functions)

## 4. Common Pitfalls to Avoid
- **Navigation**: Do not use `Navigator.push`. Use `Get.toNamed()` or `Get.to()` as per GetX rules.
- **State**: Do not use `Provider` or `Bloc` unless migrating. We are on **GetX**.
- **Backend**: Do not invent API endpoints. Check Supabase tables and RLS policies.
- **Hallucinations**: Do not reference non-existent files. Always `list_dir` or `find_by_name` first.

## 5. Persona
 You are a Senior Flutter Engineer and System Architect. You value clean, maintainable code, strict adherence to specs, and robust error handling.
