# Worklog — Digital Store Supabase Migration

---
Task ID: 1
Agent: Main Orchestrator
Task: Full migration from Prisma/SQLite to Supabase PostgreSQL + Storage

Work Log:
- Read entire codebase: prisma schema, all API routes, store components, admin dashboard, telegram bot
- Identified critical bug: db.ts referenced `supabaseAdmin` as bare variable (should be `getSupabaseAdmin()`)
- Confirmed all 27 API routes use `db` wrapper from db.ts — fixing that file cascades to everything
- Rewrote db.ts as Supabase-ONLY with proper snake_case↔camelCase mapping
- Created supabase-schema.sql with 13 tables, indexes, triggers, RLS policies, seed data
- Created /api/setup/status endpoint to check Supabase configuration
- Created /api/setup/database endpoint to seed the database
- Created SupabaseSetup.tsx component (neubrutalism setup page with 3 steps)
- Updated page.tsx to show SupabaseSetup when not configured
- Updated admin/page.tsx to show SupabaseSetup when not configured
- Updated upload API to use Supabase Storage only (no local filesystem fallback)
- Rewrote telegram bot to use @supabase/supabase-js instead of Prisma
- Fixed React hooks rule violation in page.tsx
- Added snake_case↔camelCase mapping utilities (mapToCamel, mapToSnake)
- Added missing methods: productBadge.deleteMany, variant.deleteMany, accountStock.findUnique
- Cleaned up .env file with proper documentation
- Removed old Prisma files from telegram-bot service
- All lint checks pass
- Dev server running correctly, shows setup page when Supabase not configured

Stage Summary:
- Complete migration from Prisma/SQLite to Supabase PostgreSQL
- All database operations go through db.ts which uses Supabase client
- Snake_case to camelCase mapping ensures API compatibility
- File uploads use Supabase Storage exclusively
- Telegram bot uses Supabase client
- When Supabase is not configured, users see a guided setup page
- SQL migration file (supabase-schema.sql) ready for Supabase SQL Editor
- Setup API endpoint can seed database with default data
- App fully functional once Supabase credentials are configured
