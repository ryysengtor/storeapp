-- ============================================================================
-- SUPABASE POSTGRESQL MIGRATION — Digital Store
-- ============================================================================
-- Compatible with: Supabase (PostgreSQL 15+)
-- Idempotent:      All statements use IF NOT EXISTS / OR REPLACE
-- Column naming:   snake_case (PostgreSQL convention)
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Extensions
-- ---------------------------------------------------------------------------
-- gen_random_uuid() is built-in since PostgreSQL 13, but we keep the
-- uuid-ossp extension available for any legacy code that still calls
-- uuid_generate_v4().
CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- provides gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";  -- legacy compatibility

-- ============================================================================
-- 1. HELPER: auto-update updated_at trigger function
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.set_updated_at() IS
  'Trigger function that automatically sets updated_at = NOW() on every row update.';

-- ============================================================================
-- 2. TABLES — created in dependency order
-- ============================================================================
--  Order:  categories → badges → users → admins → settings →
--          payment_methods → banners → ad_popups → products →
--          product_badges → variants → orders → account_stock
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 2a. categories
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT    NOT NULL,
  icon        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.categories IS
  'Product categories used to organise the store catalogue.';

-- ---------------------------------------------------------------------------
-- 2b. badges
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.badges (
  id            UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT    NOT NULL,
  icon          TEXT,
  color         TEXT    NOT NULL DEFAULT '#FF6B6B',
  gradient_from TEXT,
  gradient_to   TEXT,
  icon_type     TEXT    NOT NULL DEFAULT 'emoji',
  gif_url       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.badges IS
  'Visual badges / labels that can be attached to products (e.g. "Hot", "New", "Best Seller").';

-- ---------------------------------------------------------------------------
-- 2c. users
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  username    TEXT    NOT NULL UNIQUE,
  password    TEXT    NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.users IS
  'Registered customers who can place orders and track purchase history.';

-- ---------------------------------------------------------------------------
-- 2d. admins
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admins (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username  TEXT NOT NULL UNIQUE,
  password  TEXT NOT NULL
);

COMMENT ON TABLE public.admins IS
  'Store administrators with access to the management dashboard.';

-- ---------------------------------------------------------------------------
-- 2e. settings
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.settings (
  id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key   TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL
);

COMMENT ON TABLE public.settings IS
  'Key-value configuration store for site-wide settings (theme, contact info, integrations, etc.).';

-- ---------------------------------------------------------------------------
-- 2f. payment_methods
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id            UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  type          TEXT    NOT NULL,         -- e.g. 'bank', 'ewallet', 'qris'
  name          TEXT    NOT NULL,
  icon          TEXT,
  account_no    TEXT,
  account_name  TEXT,
  image_url     TEXT,
  qris_string   TEXT,
  qris_mode     TEXT    NOT NULL DEFAULT 'static',
  color         TEXT,
  enabled       BOOLEAN NOT NULL DEFAULT TRUE,
  "order"       INTEGER NOT NULL DEFAULT 0,   -- quoted: reserved word
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.payment_methods IS
  'Available payment methods displayed to customers at checkout. "order" is quoted because it is a PostgreSQL reserved word.';

-- ---------------------------------------------------------------------------
-- 2g. banners
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.banners (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url   TEXT    NOT NULL,
  title       TEXT,
  link        TEXT,
  "order"     INTEGER NOT NULL DEFAULT 0,   -- quoted: reserved word
  enabled     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.banners IS
  'Promotional banner images shown in the store carousel. "order" controls display sequence.';

-- ---------------------------------------------------------------------------
-- 2h. ad_popups
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ad_popups (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT    NOT NULL,
  description TEXT,
  image_url   TEXT,
  link        TEXT,
  enabled     BOOLEAN NOT NULL DEFAULT FALSE,
  delay       INTEGER NOT NULL DEFAULT 2000,   -- milliseconds before popup appears
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.ad_popups IS
  'Advertisement popups that appear to visitors. "delay" is the time in ms before showing.';

-- ---------------------------------------------------------------------------
-- 2i. products  (depends on categories)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id            UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT    NOT NULL,
  description   TEXT,
  usage         TEXT,
  image_url     TEXT,
  type          TEXT    NOT NULL DEFAULT 'premium',
  download_url  TEXT,
  category_id   TEXT    REFERENCES public.categories(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.products IS
  'Digital products available for purchase. category_id uses TEXT to maintain compatibility with migrated CUID values.';

-- ---------------------------------------------------------------------------
-- 2j. product_badges  (depends on products, badges)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_badges (
  product_id  TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  badge_id    TEXT NOT NULL REFERENCES public.badges(id)   ON DELETE CASCADE,
  PRIMARY KEY (product_id, badge_id)
);

COMMENT ON TABLE public.product_badges IS
  'Many-to-many join table linking products to their badges.';

-- ---------------------------------------------------------------------------
-- 2k. variants  (depends on products)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.variants (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT    NOT NULL,
  duration    INTEGER NOT NULL,            -- duration in days
  price       INTEGER NOT NULL,            -- price in smallest currency unit (e.g. IDR cents)
  product_id  TEXT    NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.variants IS
  'Purchase variants per product (e.g. 30-day / 365-day subscription tiers). price is stored in the smallest currency unit.';

-- ---------------------------------------------------------------------------
-- 2l. orders  (depends on users)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id               UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_code TEXT    NOT NULL UNIQUE,
  customer_name    TEXT    NOT NULL,
  customer_email   TEXT,
  customer_phone   TEXT    NOT NULL,
  payment_method   TEXT    NOT NULL,
  product_id       TEXT    NOT NULL,
  variant_id       TEXT    NOT NULL,
  status           TEXT    NOT NULL DEFAULT 'pending',
  user_id          TEXT    REFERENCES public.users(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  account_email    TEXT,
  account_info     TEXT,
  account_password TEXT,
  download_link    TEXT
);

COMMENT ON TABLE public.orders IS
  'Customer orders. status can be pending | paid | success | cancelled | expired. After payment, account credentials are stored in account_email / account_password / download_link.';

-- ---------------------------------------------------------------------------
-- 2m. account_stock  (depends on products, orders)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.account_stock (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT    NOT NULL,
  password    TEXT    NOT NULL,
  info        TEXT,
  is_used     BOOLEAN NOT NULL DEFAULT FALSE,
  product_id  TEXT    NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  order_id    TEXT    UNIQUE REFERENCES public.orders(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.account_stock IS
  'Pre-loaded account credentials for digital products. When an order is fulfilled, an unused row is linked via order_id.';

-- ============================================================================
-- 3. INDEXES
-- ============================================================================

-- Products
CREATE INDEX IF NOT EXISTS idx_products_category_id  ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_type         ON public.products(type);
CREATE INDEX IF NOT EXISTS idx_products_name         ON public.products(name);

-- Variants
CREATE INDEX IF NOT EXISTS idx_variants_product_id   ON public.variants(product_id);

-- Orders
CREATE INDEX IF NOT EXISTS idx_orders_transaction_code ON public.orders(transaction_code);
CREATE INDEX IF NOT EXISTS idx_orders_status           ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_user_id          ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_product_id       ON public.orders(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at       ON public.orders(created_at);

-- Account stock
CREATE INDEX IF NOT EXISTS idx_account_stock_product_id ON public.account_stock(product_id);
CREATE INDEX IF NOT EXISTS idx_account_stock_order_id   ON public.account_stock(order_id);
CREATE INDEX IF NOT EXISTS idx_account_stock_is_used    ON public.account_stock(is_used);

-- Product badges
CREATE INDEX IF NOT EXISTS idx_product_badges_product_id ON public.product_badges(product_id);
CREATE INDEX IF NOT EXISTS idx_product_badges_badge_id   ON public.product_badges(badge_id);

-- Payment methods
CREATE INDEX IF NOT EXISTS idx_payment_methods_type     ON public.payment_methods(type);
CREATE INDEX IF NOT EXISTS idx_payment_methods_enabled  ON public.payment_methods(enabled);

-- Settings
CREATE INDEX IF NOT EXISTS idx_settings_key             ON public.settings(key);

-- Banners
CREATE INDEX IF NOT EXISTS idx_banners_enabled          ON public.banners(enabled);

-- Users
CREATE INDEX IF NOT EXISTS idx_users_username           ON public.users(username);

-- ============================================================================
-- 4. TRIGGERS — auto-update updated_at on row change
-- ============================================================================

CREATE OR REPLACE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_badges_updated_at
  BEFORE UPDATE ON public.badges FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_variants_updated_at
  BEFORE UPDATE ON public.variants FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_account_stock_updated_at
  BEFORE UPDATE ON public.account_stock FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_payment_methods_updated_at
  BEFORE UPDATE ON public.payment_methods FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_banners_updated_at
  BEFORE UPDATE ON public.banners FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER trg_ad_popups_updated_at
  BEFORE UPDATE ON public.ad_popups FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================================
-- Enable RLS on every table. The policies below grant full access when the
-- request is made with the Supabase service_role key (i.e. from backend
-- code / API routes).  Anonymous / authenticated users have no direct table
-- access — all data flows through the app's API layer.
-- ============================================================================

ALTER TABLE public.categories       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_badges   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.variants         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_stock    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_popups        ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 5a. Service-role full-access policies (read + write)
-- ---------------------------------------------------------------------------

-- categories
CREATE POLICY "service_role_full_access_on_categories" ON public.categories
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- badges
CREATE POLICY "service_role_full_access_on_badges" ON public.badges
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- products
CREATE POLICY "service_role_full_access_on_products" ON public.products
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- product_badges
CREATE POLICY "service_role_full_access_on_product_badges" ON public.product_badges
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- variants
CREATE POLICY "service_role_full_access_on_variants" ON public.variants
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- account_stock
CREATE POLICY "service_role_full_access_on_account_stock" ON public.account_stock
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- orders
CREATE POLICY "service_role_full_access_on_orders" ON public.orders
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- users
CREATE POLICY "service_role_full_access_on_users" ON public.users
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- admins
CREATE POLICY "service_role_full_access_on_admins" ON public.admins
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- settings
CREATE POLICY "service_role_full_access_on_settings" ON public.settings
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- payment_methods
CREATE POLICY "service_role_full_access_on_payment_methods" ON public.payment_methods
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- banners
CREATE POLICY "service_role_full_access_on_banners" ON public.banners
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- ad_popups
CREATE POLICY "service_role_full_access_on_ad_popups" ON public.ad_popups
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- ---------------------------------------------------------------------------
-- 5b. Public read-only policies (for storefront display)
-- ---------------------------------------------------------------------------

CREATE POLICY "public_read_categories" ON public.categories
  FOR SELECT USING (true);

CREATE POLICY "public_read_badges" ON public.badges
  FOR SELECT USING (true);

CREATE POLICY "public_read_products" ON public.products
  FOR SELECT USING (true);

CREATE POLICY "public_read_product_badges" ON public.product_badges
  FOR SELECT USING (true);

CREATE POLICY "public_read_variants" ON public.variants
  FOR SELECT USING (true);

CREATE POLICY "public_read_orders" ON public.orders
  FOR SELECT USING (true);

CREATE POLICY "public_read_payment_methods" ON public.payment_methods
  FOR SELECT USING (enabled = true);

CREATE POLICY "public_read_banners" ON public.banners
  FOR SELECT USING (enabled = true);

CREATE POLICY "public_read_ad_popups" ON public.ad_popups
  FOR SELECT USING (enabled = true);

CREATE POLICY "public_read_settings" ON public.settings
  FOR SELECT USING (true);

-- account_stock, users, admins — NO public read (sensitive data)

-- ============================================================================
-- 6. STORAGE BUCKETS (run in Supabase SQL editor or dashboard)
-- ============================================================================
-- Uncomment the block below to create storage buckets for file uploads.
-- These statements require the storage schema which exists in Supabase but
-- may not be available in a plain PostgreSQL instance.

/*
INSERT INTO storage.buckets (id, name, public) VALUES
  ('products', 'products', true),
  ('banners',  'banners',  true),
  ('qris',     'qris',     true),
  ('popup',    'popup',    true),
  ('music',    'music',    true),
  ('uploads',  'uploads',  true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: public read, service_role write
CREATE POLICY "Public read access" ON storage.objects
  FOR SELECT USING (bucket_id IN ('products','banners','qris','popup','music','uploads'));

CREATE POLICY "Service role full access" ON storage.objects
  FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Authenticated insert" ON storage.objects
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated update" ON storage.objects
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete" ON storage.objects
  FOR DELETE USING (auth.role() = 'authenticated');
*/

-- ============================================================================
-- 7. SEED DATA (commented out — uncomment to populate a fresh database)
-- ============================================================================

/*
-- ==========================================================================
-- 7a. Default admin account
--   NOTE: In production, replace the plain-text password with a bcrypt hash.
-- ==========================================================================
INSERT INTO public.admins (username, password) VALUES
  ('admin', 'admin123')
ON CONFLICT (username) DO NOTHING;

-- ==========================================================================
-- 7b. Default categories
-- ==========================================================================
INSERT INTO public.categories (name, icon) VALUES
  ('Aplikasi Premium', '📱'),
  ('Produk Digital',   '💎'),
  ('Sosial Media',     '💬'),
  ('Tools',            '🔧')
ON CONFLICT DO NOTHING;

-- ==========================================================================
-- 7c. Default settings
-- ==========================================================================
INSERT INTO public.settings (key, value) VALUES
  ('siteName',             'Digital Store'),
  ('whatsappNumber',       '6281234567890'),
  ('socialInstagram',      ''),
  ('socialTwitter',        ''),
  ('socialFacebook',       ''),
  ('bannerUrl',            ''),
  ('logoUrl',              ''),
  ('qrisImageUrl',         ''),
  ('themeMode',            'light'),
  ('themePrimaryColor',    '#FFE156'),
  ('themeBackgroundColor', '#FFF8E7'),
  ('themeAccentColor',     '#FF6B9D'),
  ('telegramBotToken',     ''),
  ('telegramChatId',       ''),
  ('mailScheme',           ''),
  ('mailMailer',           'smtp'),
  ('mailHost',             ''),
  ('mailPort',             '587'),
  ('mailUsername',         ''),
  ('mailPassword',         ''),
  ('mailFromAddress',      ''),
  ('mailFromName',         ''),
  ('musicUrl',             ''),
  ('musicEnabled',         'false'),
  ('musicAutoplay',        'false'),
  ('tutorialQris',         ''),
  ('tutorialBank',         ''),
  ('tutorialEwallet',      '')
ON CONFLICT (key) DO NOTHING;

-- ==========================================================================
-- 7d. Default payment methods
-- ==========================================================================
INSERT INTO public.payment_methods (type, name, icon, account_no, account_name, color, enabled, "order") VALUES
  ('bank',     'BCA',                   '🏦', '1234567890', 'Digital Store', '#0060AF', true, 0),
  ('bank',     'BRI',                   '🏦', '0987654321', 'Digital Store', '#00529C', true, 1),
  ('ewallet',  'GoPay',                 '📱', '081234567890', 'Digital Store', '#00AED6', true, 2),
  ('ewallet',  'OVO',                   '📱', '081234567890', 'Digital Store', '#4C3494', true, 3),
  ('ewallet',  'DANA',                  '📱', '081234567890', 'Digital Store', '#108EE9', true, 4),
  ('qris',     'QRIS',                  '📷', NULL,          NULL,            '#E61E32', true, 5)
ON CONFLICT DO NOTHING;

-- ==========================================================================
-- 7e. Sample badges
-- ==========================================================================
INSERT INTO public.badges (name, icon, color, gradient_from, gradient_to, icon_type) VALUES
  ('Hot Deal',      '🔥', '#FF6B6B', '#FF6B6B', '#FF8E53', 'emoji'),
  ('Best Seller',   '⭐', '#FFD93D', '#FFD93D', '#FF6B6B', 'emoji'),
  ('New',           '🆕', '#4ECDC4', '#4ECDC4', '#44B09E', 'emoji'),
  ('Limited',       '⏰', '#A855F7', '#A855F7', '#6366F1', 'emoji'),
  ('Discount',      '💰', '#22C55E', '#22C55E', '#16A34A', 'emoji')
ON CONFLICT DO NOTHING;

*/

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================
