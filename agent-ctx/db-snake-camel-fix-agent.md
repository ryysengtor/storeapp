# Task: Fix snake_case to camelCase mapping in db.ts

## Agent: db-snake-camel-fix
## Status: COMPLETED

## Summary
Added comprehensive snake_case ↔ camelCase key mapping to `/home/z/my-project/src/lib/db.ts` to fix the mismatch between PostgreSQL snake_case columns and the camelCase keys expected by API routes and frontend components.

## Changes Made

### New Utility Functions (top of file)
1. **`snakeToCamel(str)`** — Converts snake_case strings to camelCase (e.g. `created_at` → `createdAt`)
2. **`camelToSnake(str)`** — Converts camelCase strings to snake_case (e.g. `createdAt` → `created_at`)
3. **`mapToCamel(value)`** — Recursively converts all keys in an object/array from snake_case to camelCase
4. **`mapToSnake(value)`** — Recursively converts all keys in an object/array from camelCase to snake_case

### SELECT Query Results (snake_case → camelCase)
- Applied `mapToCamel()` to ALL query return values across all entities:
  - `category.findMany`, `category.findUnique`
  - `badge.findMany`, `badge.findUnique`
  - `product.findMany`, `product.findUnique` (including nested `category`, `badges[].badge`, `variants`)
  - `productBadge.findMany` (including nested `badge`)
  - `variant.findUnique`, `variant.findMany`
  - `accountStock.findMany`, `accountStock.findFirst`, `accountStock.findUnique`
  - `order.findMany`, `order.findUnique`, `order.findFirst` (including nested `user`)
  - `user.findUnique`, `user.findMany`
  - `admin.findUnique`
  - `setting.findMany`, `setting.upsert`
  - `paymentMethod.findMany`, `paymentMethod.findUnique`
  - `banner.findMany`, `banner.findUnique`
  - `adPopup.findMany`, `adPopup.findUnique`

### INSERT/UPDATE Data (camelCase → snake_case)
- Applied `mapToSnake()` to all data payloads before insertion/update:
  - All `create` methods across all entities
  - All `update` methods across all entities
  - Product badge/variant link inserts now use `product_id`/`badge_id` instead of `productId`/`badgeId`

### WHERE Clause Field Names
- Updated `applyWhere()` to convert field names via `camelToSnake()`
- Updated `applyOrderBy()` to convert field names via `camelToSnake()`
- Fixed hardcoded `query.eq('transactionCode', ...)` → `query.eq('transaction_code', ...)`
- Fixed all inline where clause handling to use `camelToSnake(key)` for field names

### Bug Fixes Along the Way
- Fixed `order.findUnique` which used `query.eq('transactionCode', ...)` — the DB column is `transaction_code`
- Fixed product badge inserts using `productId`/`badgeId` keys — DB columns are `product_id`/`badge_id`
- Fixed variant deletes using `productId` — DB column is `product_id`
- Added missing `productBadge.deleteMany` method (used by products/[id]/route.ts)
- Added missing `variant.deleteMany` method (used by products/[id]/route.ts)
- Added missing `accountStock.findUnique` method (used by account-stock/[id]/route.ts)

### Nested Object Handling
- Product badges: The Supabase join `badges:product_badges(badge:badges(*))` returns `[{ badge: { snake_case... } }]`. After `mapToCamel`, the alias key `badge` stays as `badge`, and nested keys are converted recursively.
- Category joins: `category:categories(*)` — alias `category` preserved, nested keys converted
- User joins: `user:users(id, username)` — alias `user` preserved, nested keys converted (though `id`/`username` have no underscores)

### API Surface Preserved
- The `db` object still exports the same methods with the same signatures
- All existing API routes continue to work without changes
- Linter passes with no errors
