/**
 * Database Client — Supabase ONLY
 *
 * This module exports a unified `db` object that mirrors the Prisma-style API
 * surface but delegates every operation to Supabase (PostgreSQL via PostgREST).
 *
 * CRITICAL: Always call `getSupabaseAdmin()` as a function — never cache it at
 * module scope — because the client is lazy-initialised from environment vars.
 *
 * MAPPING: PostgreSQL columns use snake_case (e.g. `created_at`) but the
 * API routes and frontend expect camelCase (e.g. `createdAt`). This module
 * automatically converts:
 *   - SELECT results:  snake_case → camelCase  (via mapToCamel)
 *   - INSERT/UPDATE:   camelCase → snake_case  (via mapToSnake)
 *   - WHERE / ORDER BY: camelCase field names → snake_case column names
 */

import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'

// ---------------------------------------------------------------------------
// Key-mapping utilities
// ---------------------------------------------------------------------------

/**
 * Convert a snake_case string to camelCase.
 * e.g. 'created_at' → 'createdAt', 'transaction_code' → 'transactionCode'
 */
function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase())
}

/**
 * Convert a camelCase string to snake_case.
 * e.g. 'createdAt' → 'created_at', 'transactionCode' → 'transaction_code'
 */
function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
}

/**
 * Recursively convert all keys in an object (or array of objects) from
 * snake_case to camelCase. Handles nested objects and arrays.
 *
 * Special handling:
 *  - `null` and primitive values are returned as-is
 *  - Arrays are mapped element-wise
 *  - Objects have their keys converted and values processed recursively
 */
function mapToCamel<T>(value: T): any {
  if (value === null || value === undefined) return value
  if (Array.isArray(value)) return value.map(mapToCamel)
  if (typeof value !== 'object') return value
  if (value instanceof Date) return value

  const result: Record<string, any> = {}
  for (const [key, val] of Object.entries(value)) {
    result[snakeToCamel(key)] = mapToCamel(val)
  }
  return result
}

/**
 * Recursively convert all keys in an object (or array of objects) from
 * camelCase to snake_case. Used for INSERT / UPDATE payloads.
 *
 * Handles:
 *  - `null` and primitive values are returned as-is
 *  - Arrays are mapped element-wise
 *  - Objects have their keys converted and values processed recursively
 */
function mapToSnake<T>(value: T): any {
  if (value === null || value === undefined) return value
  if (Array.isArray(value)) return value.map(mapToSnake)
  if (typeof value !== 'object') return value
  if (value instanceof Date) return value

  const result: Record<string, any> = {}
  for (const [key, val] of Object.entries(value)) {
    result[camelToSnake(key)] = mapToSnake(val)
  }
  return result
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Throw a descriptive error when Supabase env vars are missing. */
function requireSupabase(): void {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env file.'
    )
  }
}

/**
 * Apply a Prisma-style `orderBy` to a Supabase query.
 * Supports `{ field: 'asc' | 'desc' }` and multi-key variants.
 * Field names are converted from camelCase to snake_case for the database.
 */
function applyOrderBy(query: any, orderBy?: Record<string, string>) {
  if (!orderBy) return query
  for (const [field, direction] of Object.entries(orderBy)) {
    query = query.order(camelToSnake(field), { ascending: direction === 'asc' })
  }
  return query
}

/**
 * Apply a flat `where` clause to a Supabase query.
 * For each key/value pair where the value is a primitive, adds an `.eq()`.
 * Key names are converted from camelCase to snake_case for the database.
 * Skips `null` values and objects (callers handle those specially).
 */
function applyWhere(query: any, where?: Record<string, any>) {
  if (!where) return query
  for (const [key, value] of Object.entries(where)) {
    if (value === null || value === undefined) continue
    if (typeof value === 'object') continue // handled per-entity
    query = query.eq(camelToSnake(key), value)
  }
  return query
}

// ---------------------------------------------------------------------------
// db — the public API
// ---------------------------------------------------------------------------

export const db = {

  // =====================================================================
  // CATEGORIES
  // =====================================================================
  category: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('categories').select('*')
      query = applyWhere(query, args?.where)
      query = applyOrderBy(query, args?.orderBy)
      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    findUnique: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('categories')
        .select('*')
        .eq('id', args.where.id)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    create: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('categories')
        .insert(mapToSnake(args.data))
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    update: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('categories')
        .update(mapToSnake(args.data))
        .eq('id', args.where.id)
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    delete: async (args: any) => {
      requireSupabase()
      const { error } = await getSupabaseAdmin()
        .from('categories')
        .delete()
        .eq('id', args.where.id)
      if (error) throw error
      return true
    },
  },

  // =====================================================================
  // BADGES
  // =====================================================================
  badge: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('badges').select('*')
      query = applyWhere(query, args?.where)
      query = applyOrderBy(query, args?.orderBy)
      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    findUnique: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('badges')
        .select('*')
        .eq('id', args.where.id)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    create: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('badges')
        .insert(mapToSnake(args.data))
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    update: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('badges')
        .update(mapToSnake(args.data))
        .eq('id', args.where.id)
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    delete: async (args: any) => {
      requireSupabase()
      const { error } = await getSupabaseAdmin()
        .from('badges')
        .delete()
        .eq('id', args.where.id)
      if (error) throw error
      return true
    },
  },

  // =====================================================================
  // PRODUCTS
  //
  // Products carry joined relations: category, badges (via product_badges),
  // and variants. The badge join returns [{ badge: {...} }] which we
  // transform to match the Prisma-style shape consumers expect.
  // =====================================================================
  product: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('products').select(`
        *,
        category:categories(*),
        badges:product_badges(badge:badges(*)),
        variants:variants(*)
      `)

      // Handle where clause — support flat fields and nested { categoryId }
      if (args?.where) {
        for (const [key, value] of Object.entries(args.where)) {
          if (value === null || value === undefined) continue
          if (typeof value === 'object') {
            // e.g. { categoryId: '...' }
            for (const [subKey, subValue] of Object.entries(value)) {
              if (subValue !== null && subValue !== undefined) {
                query = query.eq(camelToSnake(subKey), subValue)
              }
            }
          } else {
            query = query.eq(camelToSnake(key), value)
          }
        }
      }

      query = applyOrderBy(query, args?.orderBy)

      const { data, error } = await query
      if (error) throw error

      // Transform badges from [{ badge: {...} }] (Supabase join) to
      // [{ badge: {...} }] — same shape, just ensuring the array exists,
      // and applying camelCase mapping throughout.
      return (data || []).map((p: any) => {
        const mapped = mapToCamel(p)
        // The badge join returns product_badges rows: [{ badge: { snake_case... } }]
        // After mapToCamel, the nested badge objects already have camelCase keys.
        mapped.badges = p.badges?.map((pb: any) => ({ badge: mapToCamel(pb.badge) })) || []
        return mapped
      })
    },

    findUnique: async (args: any) => {
      requireSupabase()

      // When a specific select is provided, use it directly
      const selectFields = args.select
        ? Array.isArray(args.select)
          ? args.select.map((f: string) => camelToSnake(f)).join(',')
          : undefined
        : `
          *,
          category:categories(*),
          badges:product_badges(badge:badges(*)),
          variants:variants(*)
        `

      const { data, error } = await getSupabaseAdmin()
        .from('products')
        .select(selectFields || undefined)
        .eq('id', args.where.id)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      if (!data) return null

      const mapped = mapToCamel(data)
      if (data.badges) {
        mapped.badges = data.badges?.map((pb: any) => ({ badge: mapToCamel(pb.badge) })) || []
      }
      return mapped
    },

    create: async (args: any) => {
      requireSupabase()

      // Separate out relation fields — they are handled in their own tables
      const { badges, variants, ...productData } = args.data

      // Convert product scalar data to snake_case for insertion
      const { data, error } = await getSupabaseAdmin()
        .from('products')
        .insert(mapToSnake(productData))
        .select()
        .single()
      if (error) throw error

      // Insert product-badge links
      if (badges?.length) {
        const badgeInserts = badges.map((badgeId: string) => ({
          product_id: data.id,
          badge_id: badgeId,
        }))
        const { error: badgeError } = await getSupabaseAdmin()
          .from('product_badges')
          .insert(badgeInserts)
        if (badgeError) throw badgeError
      }

      // Insert variants (Prisma-style: variants.create: [...])
      if (variants?.create?.length) {
        const variantInserts = variants.create.map((v: any) => ({
          ...mapToSnake(v),
          product_id: data.id,
        }))
        const { error: variantError } = await getSupabaseAdmin()
          .from('variants')
          .insert(variantInserts)
        if (variantError) throw variantError
      }

      // Re-fetch with full relations so the caller gets a consistent shape
      return db.product.findUnique({ where: { id: data.id } })
    },

    update: async (args: any) => {
      requireSupabase()

      const { badges, variants, ...productData } = args.data

      // Update the product row itself (only if there are scalar fields)
      if (Object.keys(productData).length > 0) {
        const { error } = await getSupabaseAdmin()
          .from('products')
          .update(mapToSnake(productData))
          .eq('id', args.where.id)
          .select()
          .single()
        if (error) throw error
      }

      // Replace badge links if provided (Prisma-style: badges.set: [{id}])
      if (badges?.set !== undefined) {
        const { error: deleteBadgeError } = await getSupabaseAdmin()
          .from('product_badges')
          .delete()
          .eq('product_id', args.where.id)
        if (deleteBadgeError) throw deleteBadgeError

        if (badges.set.length) {
          const badgeInserts = badges.set.map((b: any) => ({
            product_id: args.where.id,
            badge_id: b.id,
          }))
          const { error: insertBadgeError } = await getSupabaseAdmin()
            .from('product_badges')
            .insert(badgeInserts)
          if (insertBadgeError) throw insertBadgeError
        }
      }

      // Replace all variants if provided
      if (variants) {
        const { error: deleteVariantError } = await getSupabaseAdmin()
          .from('variants')
          .delete()
          .eq('product_id', args.where.id)
        if (deleteVariantError) throw deleteVariantError

        if (variants.create?.length) {
          const variantInserts = variants.create.map((v: any) => ({
            ...mapToSnake(v),
            product_id: args.where.id,
          }))
          const { error: insertVariantError } = await getSupabaseAdmin()
            .from('variants')
            .insert(variantInserts)
          if (insertVariantError) throw insertVariantError
        }
      }

      return db.product.findUnique({ where: { id: args.where.id } })
    },

    delete: async (args: any) => {
      requireSupabase()
      const { error } = await getSupabaseAdmin()
        .from('products')
        .delete()
        .eq('id', args.where.id)
      if (error) throw error
      return true
    },
  },

  // =====================================================================
  // PRODUCT BADGE (join table)
  // =====================================================================
  productBadge: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('product_badges').select(`
        *, badge:badges(*)
      `)

      if (args?.where) {
        for (const [key, value] of Object.entries(args.where)) {
          if (typeof value === 'object' && value !== null) {
            // Support Prisma-style { productId: { every: [...] } }
            if ((value as any).every) {
              query = query.in(camelToSnake(key), (value as any).every)
            }
          } else {
            query = query.eq(camelToSnake(key), value)
          }
        }
      }

      const { data, error } = await query
      if (error) throw error
      return (data || []).map((d: any) => {
        const mapped = mapToCamel(d)
        // Ensure the nested badge object also gets mapped
        if (d.badge) {
          mapped.badge = mapToCamel(d.badge)
        }
        return mapped
      })
    },

    deleteMany: async (args: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('product_badges').delete()
      if (args?.where) {
        for (const [key, value] of Object.entries(args.where)) {
          if (value !== null && value !== undefined) {
            query = query.eq(camelToSnake(key), value)
          }
        }
      }
      const { error } = await query
      if (error) throw error
      return true
    },
  },

  // =====================================================================
  // VARIANTS
  // =====================================================================
  variant: {
    findUnique: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('variants')
        .select('*')
        .eq('id', args.where.id)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('variants').select('*')
      if (args?.where) {
        for (const [key, value] of Object.entries(args.where)) {
          query = query.eq(camelToSnake(key), value)
        }
      }
      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    deleteMany: async (args: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('variants').delete()
      if (args?.where) {
        for (const [key, value] of Object.entries(args.where)) {
          if (value !== null && value !== undefined) {
            query = query.eq(camelToSnake(key), value)
          }
        }
      }
      const { error } = await query
      if (error) throw error
      return true
    },
  },

  // =====================================================================
  // ACCOUNT STOCK
  //
  // The `isUsed` boolean is returned as-is from PostgreSQL. With mapToCamel
  // the `is_used` column is automatically converted to `isUsed`.
  // =====================================================================
  accountStock: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('account_stock').select('*')

      if (args?.where) {
        for (const [key, value] of Object.entries(args.where)) {
          if (typeof value === 'object' && value !== null) {
            // Flatten nested where, e.g. { product: { id: '...' } }
            for (const [subKey, subValue] of Object.entries(value as any)) {
              query = query.eq(camelToSnake(subKey), subValue)
            }
          } else {
            query = query.eq(camelToSnake(key), value)
          }
        }
      }

      query = applyOrderBy(query, args?.orderBy)

      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    findFirst: async (args: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('account_stock').select('*')

      if (args?.where) {
        for (const [key, value] of Object.entries(args.where)) {
          if (typeof value === 'object' && value !== null) {
            for (const [subKey, subValue] of Object.entries(value as any)) {
              query = query.eq(camelToSnake(subKey), subValue)
            }
          } else {
            query = query.eq(camelToSnake(key), value)
          }
        }
      }

      query = query.limit(1)
      const { data, error } = await query
      if (error) throw error
      const item = data?.[0]
      return item ? mapToCamel(item) : null
    },

    findUnique: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('account_stock')
        .select('*')
        .eq('id', args.where.id)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    create: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('account_stock')
        .insert(mapToSnake(args.data))
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    update: async (args: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('account_stock').update(mapToSnake(args.data))
      if (args.where.id) {
        query = query.eq('id', args.where.id)
      }
      const { data, error } = await query.select().single()
      if (error) throw error
      return mapToCamel(data)
    },

    delete: async (args: any) => {
      requireSupabase()
      const { error } = await getSupabaseAdmin()
        .from('account_stock')
        .delete()
        .eq('id', args.where.id)
      if (error) throw error
      return true
    },
  },

  // =====================================================================
  // ORDERS
  //
  // Orders join the `users` table for the `user` relation.
  // =====================================================================
  order: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('orders').select(`
        *,
        user:users(id, username)
      `)

      if (args?.where) {
        for (const [key, value] of Object.entries(args.where)) {
          if (value === null || value === undefined) continue
          if (typeof value === 'object') continue // complex — skip for now
          query = query.eq(camelToSnake(key), value)
        }
      }

      query = applyOrderBy(query, args?.orderBy)

      const { data, error } = await query
      if (error) throw error
      // mapToCamel handles nested `user` object automatically
      return mapToCamel(data || [])
    },

    findUnique: async (args: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('orders').select(`
        *,
        user:users(id, username)
      `)

      if (args.where.id) {
        query = query.eq('id', args.where.id)
      } else if (args.where.transactionCode) {
        // DB column is `transaction_code`, not `transactionCode`
        query = query.eq('transaction_code', args.where.transactionCode)
      }

      const { data, error } = await query.single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    findFirst: async (args: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('orders').select('*')

      if (args.where) {
        for (const [key, value] of Object.entries(args.where)) {
          if (value === null || value === undefined) continue
          if (typeof value === 'object') continue // complex — skip for now
          query = query.eq(camelToSnake(key), value)
        }
      }

      query = query.limit(1)
      const { data, error } = await query
      if (error) throw error
      const item = data?.[0]
      return item ? mapToCamel(item) : null
    },

    create: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('orders')
        .insert(mapToSnake(args.data))
        .select(`
          *,
          user:users(id, username)
        `)
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    update: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('orders')
        .update(mapToSnake(args.data))
        .eq('id', args.where.id)
        .select(`
          *,
          user:users(id, username)
        `)
        .single()
      if (error) throw error
      return mapToCamel(data)
    },
  },

  // =====================================================================
  // USERS
  // =====================================================================
  user: {
    findUnique: async (args: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('users').select('*')
      if (args.where.id) {
        query = query.eq('id', args.where.id)
      } else if (args.where.username) {
        query = query.eq('username', args.where.username)
      }
      const { data, error } = await query.single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('users').select('*')
      query = applyOrderBy(query, args?.orderBy)
      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    create: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('users')
        .insert(mapToSnake(args.data))
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },
  },

  // =====================================================================
  // ADMINS
  // =====================================================================
  admin: {
    findUnique: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('admins')
        .select('*')
        .eq('username', args.where.username)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },
  },

  // =====================================================================
  // SETTINGS
  //
  // Settings uses a key/value pair. `upsert` relies on the `key` unique
  // constraint for on-conflict resolution.
  // =====================================================================
  setting: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('settings').select('*')
      // Support Prisma-style { where: { key: { in: [...] } } }
      if (args?.where?.key?.in) {
        query = query.in('key', args.where.key.in)
      }
      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    upsert: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('settings')
        .upsert(
          { key: args.where.key.key, value: args.update.value },
          { onConflict: 'key' }
        )
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },
  },

  // =====================================================================
  // PAYMENT METHODS
  //
  // The `enabled` boolean is automatically mapped by mapToCamel.
  // =====================================================================
  paymentMethod: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('payment_methods').select('*')
      if (args?.where?.enabled !== undefined) {
        query = query.eq('enabled', args.where.enabled)
      }
      query = applyOrderBy(query, args?.orderBy)
      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    findUnique: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('payment_methods')
        .select('*')
        .eq('id', args.where.id)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    create: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('payment_methods')
        .insert(mapToSnake(args.data))
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    update: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('payment_methods')
        .update(mapToSnake(args.data))
        .eq('id', args.where.id)
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    delete: async (args: any) => {
      requireSupabase()
      const { error } = await getSupabaseAdmin()
        .from('payment_methods')
        .delete()
        .eq('id', args.where.id)
      if (error) throw error
      return true
    },
  },

  // =====================================================================
  // BANNERS
  // =====================================================================
  banner: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('banners').select('*')
      query = applyOrderBy(query, args?.orderBy)
      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    findUnique: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('banners')
        .select('*')
        .eq('id', args.where.id)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    create: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('banners')
        .insert(mapToSnake(args.data))
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    update: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('banners')
        .update(mapToSnake(args.data))
        .eq('id', args.where.id)
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    delete: async (args: any) => {
      requireSupabase()
      const { error } = await getSupabaseAdmin()
        .from('banners')
        .delete()
        .eq('id', args.where.id)
      if (error) throw error
      return true
    },
  },

  // =====================================================================
  // AD POPUPS
  // =====================================================================
  adPopup: {
    findMany: async (args?: any) => {
      requireSupabase()
      let query = getSupabaseAdmin().from('ad_popups').select('*')
      query = applyOrderBy(query, args?.orderBy)
      const { data, error } = await query
      if (error) throw error
      return mapToCamel(data || [])
    },

    findUnique: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('ad_popups')
        .select('*')
        .eq('id', args.where.id)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      return data ? mapToCamel(data) : null
    },

    create: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('ad_popups')
        .insert(mapToSnake(args.data))
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    update: async (args: any) => {
      requireSupabase()
      const { data, error } = await getSupabaseAdmin()
        .from('ad_popups')
        .update(mapToSnake(args.data))
        .eq('id', args.where.id)
        .select()
        .single()
      if (error) throw error
      return mapToCamel(data)
    },

    delete: async (args: any) => {
      requireSupabase()
      const { error } = await getSupabaseAdmin()
        .from('ad_popups')
        .delete()
        .eq('id', args.where.id)
      if (error) throw error
      return true
    },
  },
}
