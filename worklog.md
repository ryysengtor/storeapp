---
Task ID: 1
Agent: Main Agent
Task: MIGRASI SISTEM KE SUPABASE - Full restructure from SQLite/Prisma to Supabase

Work Log:
- Installed @supabase/supabase-js package
- Created /src/lib/supabase.ts - Lazy-initialized Supabase client with dual mode support
  - getSupabase() - client-side (anon key)
  - getSupabaseAdmin() - server-side (service role key)
  - isSupabaseConfigured() - helper to check if Supabase env vars are set
  - uploadToStorage() / deleteFromStorage() - Storage helpers
  - getStorageUrl() - public URL helper
- Created /supabase-schema.sql - Complete PostgreSQL schema matching all Prisma models
  - categories, badges, products, product_badges, variants, account_stock, users, orders, admins, settings, payment_methods, banners, ad_popups
  - Indexes for performance
  - Auto-update triggers (updatedAt)
  - Seed data (admin, default settings)
  - Storage bucket creation SQL
- Updated /src/lib/db.ts - Unified database client with Supabase/Prisma dual-mode
  - When Supabase is configured (env vars present): uses Supabase client
  - When Supabase is NOT configured: falls back to Prisma/SQLite
  - All existing API routes continue to work without changes
  - Drop-in replacement: `db.category.findMany()` works the same way
- Created /src/app/api/upload/route.ts - File upload with Supabase Storage support
  - Tries Supabase Storage first when configured
  - Falls back to local filesystem when Supabase not configured
- Updated /src/lib/supabase.ts - Fixed lazy initialization to prevent crashes
  - getSupabaseAdmin() only creates client when called
  - Placeholder client for when env vars are missing
- Updated .env with Supabase environment variables template

Stage Summary:
- System now supports dual-mode: Supabase (when configured) or Prisma/SQLite (fallback)
- All API endpoints tested and working (products, settings, categories, payment-methods, banners)
- Admin panel accessible at /admin
- Lint passes cleanly
- No breaking changes to existing functionality
- To activate Supabase: add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY to .env
- Run supabase-schema.sql against your Supabase PostgreSQL database to create tables
