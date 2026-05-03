-- ============================================
-- SUPABASE DATABASE SCHEMA
-- Digital Store - Neubrutalism
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CATEGORIES
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  icon TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- BADGES
-- ============================================
CREATE TABLE IF NOT EXISTS badges (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT NOT NULL DEFAULT '#FF6B6B',
  "gradientFrom" TEXT,
  "gradientTo" TEXT,
  "iconType" TEXT NOT NULL DEFAULT 'emoji',
  "gifUrl" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- PRODUCTS
-- ============================================
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  usage TEXT,
  "imageUrl" TEXT,
  type TEXT NOT NULL DEFAULT 'premium',
  "downloadUrl" TEXT,
  "categoryId" TEXT REFERENCES categories(id) ON DELETE SET NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- PRODUCT_BADGES (join table)
-- ============================================
CREATE TABLE IF NOT EXISTS product_badges (
  "productId" TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  "badgeId" TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  PRIMARY KEY ("productId", "badgeId")
);

-- ============================================
-- VARIANTS
-- ============================================
CREATE TABLE IF NOT EXISTS variants (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 0,
  price INTEGER NOT NULL DEFAULT 0,
  "productId" TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- ACCOUNT_STOCK
-- ============================================
CREATE TABLE IF NOT EXISTS account_stock (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  password TEXT NOT NULL,
  info TEXT,
  "isUsed" BOOLEAN NOT NULL DEFAULT FALSE,
  "productId" TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  "orderId" TEXT UNIQUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- USERS
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- ORDERS
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  "transactionCode" TEXT NOT NULL UNIQUE,
  "customerName" TEXT NOT NULL,
  "customerEmail" TEXT,
  "customerPhone" TEXT NOT NULL,
  "paymentMethod" TEXT NOT NULL DEFAULT 'Belum Dipilih',
  "productId" TEXT NOT NULL,
  "variantId" TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  "userId" TEXT REFERENCES users(id) ON DELETE SET NULL,
  "accountEmail" TEXT,
  "accountPassword" TEXT,
  "accountInfo" TEXT,
  "downloadLink" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- ADMINS
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);

-- ============================================
-- SETTINGS
-- ============================================
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL
);

-- ============================================
-- PAYMENT_METHODS
-- ============================================
CREATE TABLE IF NOT EXISTS payment_methods (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  icon TEXT,
  "accountNo" TEXT,
  "accountName" TEXT,
  "imageUrl" TEXT,
  "qrisString" TEXT,
  "qrisMode" TEXT NOT NULL DEFAULT 'static',
  color TEXT,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  "order" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- BANNERS
-- ============================================
CREATE TABLE IF NOT EXISTS banners (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  "imageUrl" TEXT NOT NULL,
  title TEXT,
  link TEXT,
  "order" INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- AD_POPUPS
-- ============================================
CREATE TABLE IF NOT EXISTS ad_popups (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  "imageUrl" TEXT,
  link TEXT,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  delay INTEGER NOT NULL DEFAULT 2000,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_products_category ON products("categoryId");
CREATE INDEX IF NOT EXISTS idx_products_type ON products(type);
CREATE INDEX IF NOT EXISTS idx_variants_product ON variants("productId");
CREATE INDEX IF NOT EXISTS idx_account_stock_product ON account_stock("productId");
CREATE INDEX IF NOT EXISTS idx_account_stock_order ON account_stock("orderId");
CREATE INDEX IF NOT EXISTS idx_account_stock_used ON account_stock("isUsed");
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders("userId");
CREATE INDEX IF NOT EXISTS idx_orders_transaction ON orders("transactionCode");
CREATE INDEX IF NOT EXISTS idx_payment_methods_type ON payment_methods(type);
CREATE INDEX IF NOT EXISTS idx_payment_methods_enabled ON payment_methods(enabled);
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);

-- ============================================
-- STORAGE BUCKETS (run in Supabase dashboard or via API)
-- ============================================
-- INSERT INTO storage.buckets (id, name, public) VALUES 
--   ('products', 'products', true),
--   ('banners', 'banners', true),
--   ('qris', 'qris', true),
--   ('popup', 'popup', true),
--   ('music', 'music', true),
--   ('uploads', 'uploads', true);

-- ============================================
-- STORAGE POLICIES (public read, authenticated write)
-- ============================================
-- CREATE POLICY "Public read access" ON storage.objects FOR SELECT USING (bucket_id IN ('products', 'banners', 'qris', 'popup', 'music', 'uploads'));
-- CREATE POLICY "Authenticated write access" ON storage.objects FOR INSERT WITH CHECK (auth.role() = 'authenticated');
-- CREATE POLICY "Authenticated update access" ON storage.objects FOR UPDATE USING (auth.role() = 'authenticated');
-- CREATE POLICY "Authenticated delete access" ON storage.objects FOR DELETE USING (auth.role() = 'authenticated');
-- CREATE POLICY "Service role full access" ON storage.objects FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- SEED DATA: Default admin
-- ============================================
INSERT INTO admins (username, password) VALUES ('admin', 'admin123') ON CONFLICT (username) DO NOTHING;

-- ============================================
-- SEED DATA: Default settings
-- ============================================
INSERT INTO settings (key, value) VALUES 
  ('siteName', 'Digital Store'),
  ('whatsappNumber', '6281234567890'),
  ('socialInstagram', ''),
  ('socialTwitter', ''),
  ('socialFacebook', ''),
  ('bannerUrl', ''),
  ('logoUrl', ''),
  ('qrisImageUrl', ''),
  ('themeMode', 'light'),
  ('themePrimaryColor', '#FFE156'),
  ('themeBackgroundColor', '#FFF8E7'),
  ('themeAccentColor', '#FF6B9D'),
  ('telegramBotToken', ''),
  ('telegramChatId', ''),
  ('mailScheme', ''),
  ('mailMailer', 'smtp'),
  ('mailHost', ''),
  ('mailPort', '587'),
  ('mailUsername', ''),
  ('mailPassword', ''),
  ('mailFromAddress', ''),
  ('mailFromName', ''),
  ('musicUrl', ''),
  ('musicEnabled', 'false'),
  ('musicAutoplay', 'false'),
  ('tutorialQris', ''),
  ('tutorialBank', ''),
  ('tutorialEwallet', '')
ON CONFLICT (key) DO NOTHING;

-- ============================================
-- AUTO-UPDATE TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply auto-update triggers
CREATE OR REPLACE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_badges_updated_at BEFORE UPDATE ON badges FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_variants_updated_at BEFORE UPDATE ON variants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_account_stock_updated_at BEFORE UPDATE ON account_stock FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_payment_methods_updated_at BEFORE UPDATE ON payment_methods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_banners_updated_at BEFORE UPDATE ON banners FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE OR REPLACE TRIGGER update_ad_popups_updated_at BEFORE UPDATE ON ad_popups FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
