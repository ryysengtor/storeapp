import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'
import { PrismaClient } from '@prisma/client'

// Prisma client (fallback when Supabase is not configured)
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Unified database client that uses Supabase when available, Prisma as fallback
// Export `db` for backward compatibility - this redirects to Supabase
export const db = {
  // Check which backend to use
  get isSupabase() {
    return isSupabaseConfigured()
  },

  // ============= CATEGORIES =============
  category: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('categories').select('*')
        if (args?.orderBy) {
          const [field, direction] = Object.entries(args.orderBy)[0] as [string, string]
          query = query.order(field, { ascending: direction === 'asc' })
        }
        const { data, error } = await query
        if (error) throw error
        return data || []
      }
      return prisma.category.findMany(args)
    },
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('categories')
          .select('*')
          .eq('id', args.where.id)
          .single()
        if (error && error.code !== 'PGRST116') throw error
        return data
      }
      return prisma.category.findUnique(args)
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('categories')
          .insert(args.data)
          .select()
          .single()
        if (error) throw error
        return data
      }
      return prisma.category.create(args)
    },
    update: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('categories')
          .update(args.data)
          .eq('id', args.where.id)
          .select()
          .single()
        if (error) throw error
        return data
      }
      return prisma.category.update(args)
    },
    delete: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { error } = await supabaseAdmin
          .from('categories')
          .delete()
          .eq('id', args.where.id)
        if (error) throw error
        return true
      }
      return prisma.category.delete(args)
    },
  },

  // ============= BADGES =============
  badge: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('badges').select('*')
        if (args?.orderBy) {
          const [field, direction] = Object.entries(args.orderBy)[0] as [string, string]
          query = query.order(field, { ascending: direction === 'asc' })
        }
        const { data, error } = await query
        if (error) throw error
        return data || []
      }
      return prisma.badge.findMany(args)
    },
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('badges')
          .select('*')
          .eq('id', args.where.id)
          .single()
        if (error && error.code !== 'PGRST116') throw error
        return data
      }
      return prisma.badge.findUnique(args)
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('badges')
          .insert(args.data)
          .select()
          .single()
        if (error) throw error
        return data
      }
      return prisma.badge.create(args)
    },
    update: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('badges')
          .update(args.data)
          .eq('id', args.where.id)
          .select()
          .single()
        if (error) throw error
        return data
      }
      return prisma.badge.update(args)
    },
    delete: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { error } = await supabaseAdmin
          .from('badges')
          .delete()
          .eq('id', args.where.id)
        if (error) throw error
        return true
      }
      return prisma.badge.delete(args)
    },
  },

  // ============= PRODUCTS =============
  product: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('products').select(`
          *,
          category:categories(*),
          badges:product_badges(badge:badges(*)),
          variants:variants(*)
        `)
        if (args?.where) {
          for (const [key, value] of Object.entries(args.where)) {
            if (value === null) continue
            if (typeof value === 'object' && value !== null) {
              // Handle nested filters
              if ((value as any).categoryId) {
                query = query.eq('categoryId', (value as any).categoryId)
              }
            } else {
              query = query.eq(key, value)
            }
          }
        }
        if (args?.orderBy) {
          const [field, direction] = Object.entries(args.orderBy)[0] as [string, string]
          query = query.order(field, { ascending: direction === 'asc' })
        }
        const { data, error } = await query
        if (error) throw error
        // Transform to match Prisma response format
        return (data || []).map((p: any) => ({
          ...p,
          badges: p.badges?.map((pb: any) => ({ badge: pb.badge })) || [],
        }))
      }
      return prisma.product.findMany({
        ...args,
        include: {
          category: true,
          badges: { include: { badge: true } },
          variants: true,
        },
      })
    },
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { select } = args
        const selectFields = select
          ? Array.isArray(select)
            ? select.join(',')
            : undefined
          : `
          *,
          category:categories(*),
          badges:product_badges(badge:badges(*)),
          variants:variants(*)
        `

        const { data, error } = await supabaseAdmin
          .from('products')
          .select(selectFields || undefined)
          .eq('id', args.where.id)
          .single()
        if (error && error.code !== 'PGRST116') throw error
        if (data && data.badges) {
          data.badges = data.badges?.map((pb: any) => ({ badge: pb.badge })) || []
        }
        return data
      }
      return prisma.product.findUnique({
        ...args,
        include: args.select ? undefined : {
          category: true,
          badges: { include: { badge: true } },
          variants: true,
        },
      })
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { badges, variants, ...productData } = args.data
        const { data, error } = await supabaseAdmin
          .from('products')
          .insert(productData)
          .select()
          .single()
        if (error) throw error

        // Create badges if provided
        if (badges?.length) {
          const badgeInserts = badges.map((badgeId: string) => ({
            productId: data.id,
            badgeId,
          }))
          await getSupabaseAdmin().from('product_badges').insert(badgeInserts)
        }

        // Create variants if provided
        if (variants?.create?.length) {
          const variantInserts = variants.create.map((v: any) => ({
            ...v,
            productId: data.id,
          }))
          await getSupabaseAdmin().from('variants').insert(variantInserts)
        }

        // Re-fetch with relations
        return db.product.findUnique({ where: { id: data.id } })
      }
      return prisma.product.create({
        ...args,
        include: {
          category: true,
          badges: { include: { badge: true } },
          variants: true,
        },
      })
    },
    update: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { badges, variants, ...productData } = args.data
        const { data, error } = await supabaseAdmin
          .from('products')
          .update(productData)
          .eq('id', args.where.id)
          .select()
          .single()
        if (error) throw error

        // Update badges if provided
        if (badges?.set !== undefined) {
          await supabaseAdmin
            .from('product_badges')
            .delete()
            .eq('productId', args.where.id)
          if (badges.set.length) {
            const badgeInserts = badges.set.map((b: any) => ({
              productId: args.where.id,
              badgeId: b.id,
            }))
            await getSupabaseAdmin().from('product_badges').insert(badgeInserts)
          }
        }

        // Update variants if provided
        if (variants) {
          // Delete existing variants
          await supabaseAdmin
            .from('variants')
            .delete()
            .eq('productId', args.where.id)
          // Create new variants
          if (variants.create?.length) {
            const variantInserts = variants.create.map((v: any) => ({
              ...v,
              productId: args.where.id,
            }))
            await getSupabaseAdmin().from('variants').insert(variantInserts)
          }
        }

        return db.product.findUnique({ where: { id: args.where.id } })
      }
      return prisma.product.update({
        ...args,
        include: {
          category: true,
          badges: { include: { badge: true } },
          variants: true,
        },
      })
    },
    delete: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { error } = await supabaseAdmin
          .from('products')
          .delete()
          .eq('id', args.where.id)
        if (error) throw error
        return true
      }
      return prisma.product.delete(args)
    },
  },

  // ============= PRODUCT BADGE (join table) =============
  productBadge: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('product_badges').select(`
          *, badge:badges(*)
        `)
        if (args?.where) {
          for (const [key, value] of Object.entries(args.where)) {
            if (typeof value === 'object' && value !== null) {
              if ((value as any).every) {
                query = query.in(key, (value as any).every)
              }
            } else {
              query = query.eq(key, value)
            }
          }
        }
        const { data, error } = await query
        if (error) throw error
        return data || []
      }
      return prisma.productBadge.findMany(args)
    },
  },

  // ============= VARIANTS =============
  variant: {
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('variants')
          .select('*')
          .eq('id', args.where.id)
          .single()
        if (error && error.code !== 'PGRST116') throw error
        return data
      }
      return prisma.variant.findUnique(args)
    },
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('variants').select('*')
        if (args?.where) {
          for (const [key, value] of Object.entries(args.where)) {
            query = query.eq(key, value)
          }
        }
        const { data, error } = await query
        if (error) throw error
        return data || []
      }
      return prisma.variant.findMany(args)
    },
  },

  // ============= ACCOUNT STOCK =============
  accountStock: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('account_stock').select('*')
        if (args?.where) {
          for (const [key, value] of Object.entries(args.where)) {
            if (typeof value === 'object' && value !== null) {
              for (const [subKey, subValue] of Object.entries(value as any)) {
                query = query.eq(subKey, subValue)
              }
            } else {
              query = query.eq(key, value)
            }
          }
        }
        if (args?.orderBy) {
          const [field, direction] = Object.entries(args.orderBy)[0] as [string, string]
          query = query.order(field, { ascending: direction === 'asc' })
        }
        const { data, error } = await query
        if (error) throw error
        return (data || []).map((d: any) => ({
          ...d,
          isUsed: d.isUsed,
        }))
      }
      return prisma.accountStock.findMany(args)
    },
    findFirst: async (args: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('account_stock').select('*')
        if (args?.where) {
          for (const [key, value] of Object.entries(args.where)) {
            if (typeof value === 'object' && value !== null) {
              for (const [subKey, subValue] of Object.entries(value as any)) {
                query = query.eq(subKey, subValue)
              }
            } else {
              query = query.eq(key, value)
            }
          }
        }
        query = query.limit(1)
        const { data, error } = await query
        if (error) throw error
        const item = data?.[0]
        return item ? { ...item, isUsed: item.isUsed } : null
      }
      return prisma.accountStock.findFirst(args)
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('account_stock')
          .insert(args.data)
          .select()
          .single()
        if (error) throw error
        return { ...data, isUsed: data.isUsed }
      }
      return prisma.accountStock.create(args)
    },
    update: async (args: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('account_stock').update(args.data)
        if (args.where.id) {
          query = query.eq('id', args.where.id)
        }
        const { data, error } = await query.select().single()
        if (error) throw error
        return { ...data, isUsed: data.isUsed }
      }
      return prisma.accountStock.update(args)
    },
    delete: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { error } = await supabaseAdmin
          .from('account_stock')
          .delete()
          .eq('id', args.where.id)
        if (error) throw error
        return true
      }
      return prisma.accountStock.delete(args)
    },
  },

  // ============= ORDERS =============
  order: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('orders').select(`
          *,
          user:users(id, username)
        `)
        if (args?.where) {
          for (const [key, value] of Object.entries(args.where)) {
            if (typeof value === 'object' && value !== null) {
              // Skip complex where clauses for now
            } else {
              query = query.eq(key, value)
            }
          }
        }
        if (args?.orderBy) {
          const [field, direction] = Object.entries(args.orderBy)[0] as [string, string]
          query = query.order(field, { ascending: direction === 'asc' })
        }
        const { data, error } = await query
        if (error) throw error
        return data || []
      }
      return prisma.order.findMany(args)
    },
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('orders').select(`
          *,
          user:users(id, username)
        `)
        if (args.where.id) {
          query = query.eq('id', args.where.id)
        } else if (args.where.transactionCode) {
          query = query.eq('transactionCode', args.where.transactionCode)
        }
        const { data, error } = await query.single()
        if (error && error.code !== 'PGRST116') throw error
        return data
      }
      return prisma.order.findUnique(args)
    },
    findFirst: async (args: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('orders').select('*')
        if (args.where) {
          for (const [key, value] of Object.entries(args.where)) {
            if (typeof value === 'object' && value !== null) {
              // Skip complex where clauses
            } else {
              query = query.eq(key, value)
            }
          }
        }
        query = query.limit(1)
        const { data, error } = await query
        if (error) throw error
        return data?.[0] || null
      }
      return prisma.order.findFirst(args)
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('orders')
          .insert(args.data)
          .select(`
            *,
            user:users(id, username)
          `)
          .single()
        if (error) throw error
        return data
      }
      return prisma.order.create(args)
    },
    update: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('orders')
          .update(args.data)
          .eq('id', args.where.id)
          .select(`
            *,
            user:users(id, username)
          `)
          .single()
        if (error) throw error
        return data
      }
      return prisma.order.update(args)
    },
  },

  // ============= USERS =============
  user: {
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('users').select('*')
        if (args.where.id) {
          query = query.eq('id', args.where.id)
        } else if (args.where.username) {
          query = query.eq('username', args.where.username)
        }
        const { data, error } = await query.single()
        if (error && error.code !== 'PGRST116') throw error
        return data
      }
      return prisma.user.findUnique(args)
    },
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('users').select('*')
        if (args?.orderBy) {
          const [field, direction] = Object.entries(args.orderBy)[0] as [string, string]
          query = query.order(field, { ascending: direction === 'asc' })
        }
        const { data, error } = await query
        if (error) throw error
        return data || []
      }
      return prisma.user.findMany(args)
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('users')
          .insert(args.data)
          .select()
          .single()
        if (error) throw error
        return data
      }
      return prisma.user.create(args)
    },
  },

  // ============= ADMINS =============
  admin: {
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('admins')
          .select('*')
          .eq('username', args.where.username)
          .single()
        if (error && error.code !== 'PGRST116') throw error
        return data
      }
      return prisma.admin.findUnique(args)
    },
  },

  // ============= SETTINGS =============
  setting: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('settings').select('*')
        if (args?.where?.key?.in) {
          query = query.in('key', args.where.key.in)
        }
        const { data, error } = await query
        if (error) throw error
        return data || []
      }
      return prisma.setting.findMany(args)
    },
    upsert: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('settings')
          .upsert(
            { key: args.where.key.key, value: args.update.value },
            { onConflict: 'key' }
          )
          .select()
          .single()
        if (error) throw error
        return data
      }
      return prisma.setting.upsert(args)
    },
  },

  // ============= PAYMENT METHODS =============
  paymentMethod: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('payment_methods').select('*')
        if (args?.where?.enabled !== undefined) {
          query = query.eq('enabled', args.where.enabled)
        }
        if (args?.orderBy) {
          const [field, direction] = Object.entries(args.orderBy)[0] as [string, string]
          query = query.order(field, { ascending: direction === 'asc' })
        }
        const { data, error } = await query
        if (error) throw error
        return (data || []).map((d: any) => ({
          ...d,
          enabled: d.enabled,
        }))
      }
      return prisma.paymentMethod.findMany(args)
    },
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('payment_methods')
          .select('*')
          .eq('id', args.where.id)
          .single()
        if (error && error.code !== 'PGRST116') throw error
        return data ? { ...data, enabled: data.enabled } : null
      }
      return prisma.paymentMethod.findUnique(args)
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('payment_methods')
          .insert(args.data)
          .select()
          .single()
        if (error) throw error
        return { ...data, enabled: data.enabled }
      }
      return prisma.paymentMethod.create(args)
    },
    update: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('payment_methods')
          .update(args.data)
          .eq('id', args.where.id)
          .select()
          .single()
        if (error) throw error
        return { ...data, enabled: data.enabled }
      }
      return prisma.paymentMethod.update(args)
    },
    delete: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { error } = await supabaseAdmin
          .from('payment_methods')
          .delete()
          .eq('id', args.where.id)
        if (error) throw error
        return true
      }
      return prisma.paymentMethod.delete(args)
    },
  },

  // ============= BANNERS =============
  banner: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('banners').select('*')
        if (args?.orderBy) {
          const entries = Object.entries(args.orderBy)
          for (const [field, direction] of entries) {
            query = query.order(field, { ascending: (direction as string) === 'asc' })
          }
        }
        const { data, error } = await query
        if (error) throw error
        return (data || []).map((d: any) => ({
          ...d,
          enabled: d.enabled,
        }))
      }
      return prisma.banner.findMany(args)
    },
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('banners')
          .select('*')
          .eq('id', args.where.id)
          .single()
        if (error && error.code !== 'PGRST116') throw error
        return data ? { ...data, enabled: data.enabled } : null
      }
      return prisma.banner.findUnique(args)
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('banners')
          .insert(args.data)
          .select()
          .single()
        if (error) throw error
        return { ...data, enabled: data.enabled }
      }
      return prisma.banner.create(args)
    },
    update: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('banners')
          .update(args.data)
          .eq('id', args.where.id)
          .select()
          .single()
        if (error) throw error
        return { ...data, enabled: data.enabled }
      }
      return prisma.banner.update(args)
    },
    delete: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { error } = await supabaseAdmin
          .from('banners')
          .delete()
          .eq('id', args.where.id)
        if (error) throw error
        return true
      }
      return prisma.banner.delete(args)
    },
  },

  // ============= AD POPUPS =============
  adPopup: {
    findMany: async (args?: any) => {
      if (isSupabaseConfigured()) {
        let query = getSupabaseAdmin().from('ad_popups').select('*')
        if (args?.orderBy) {
          const [field, direction] = Object.entries(args.orderBy)[0] as [string, string]
          query = query.order(field, { ascending: direction === 'asc' })
        }
        const { data, error } = await query
        if (error) throw error
        return (data || []).map((d: any) => ({
          ...d,
          enabled: d.enabled,
        }))
      }
      return prisma.adPopup.findMany(args)
    },
    findUnique: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('ad_popups')
          .select('*')
          .eq('id', args.where.id)
          .single()
        if (error && error.code !== 'PGRST116') throw error
        return data ? { ...data, enabled: data.enabled } : null
      }
      return prisma.adPopup.findUnique(args)
    },
    create: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('ad_popups')
          .insert(args.data)
          .select()
          .single()
        if (error) throw error
        return { ...data, enabled: data.enabled }
      }
      return prisma.adPopup.create(args)
    },
    update: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { data, error } = await supabaseAdmin
          .from('ad_popups')
          .update(args.data)
          .eq('id', args.where.id)
          .select()
          .single()
        if (error) throw error
        return { ...data, enabled: data.enabled }
      }
      return prisma.adPopup.update(args)
    },
    delete: async (args: any) => {
      if (isSupabaseConfigured()) {
        const { error } = await supabaseAdmin
          .from('ad_popups')
          .delete()
          .eq('id', args.where.id)
        if (error) throw error
        return true
      }
      return prisma.adPopup.delete(args)
    },
  },
}
