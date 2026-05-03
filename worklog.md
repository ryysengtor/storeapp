---
Task ID: 1
Agent: Main Agent
Task: Add Theme Settings, Banner Carousel, and Transaction Check features

Work Log:
- Added Banner model to Prisma schema with imageUrl, title, link, order, enabled fields
- Ran db:push to sync schema to SQLite database
- Created /api/banners route.ts (GET all, POST create)
- Created /api/banners/[id]/route.ts (GET, PUT, DELETE)
- Created /api/orders/check/route.ts (GET with code query param)
- Updated /api/settings/route.ts to accept themeMode, themePrimaryColor, themeBackgroundColor, themeAccentColor keys
- Updated /api/seed/route.ts to clear Banner table and add default theme settings
- Inserted default theme settings into existing database
- Updated Zustand store with Banner interface, banners state, fetchBanners action, cek-transaksi ViewType, and theme-related Settings fields
- Created ThemeProvider component that reads theme settings and applies CSS custom properties + dark mode class
- Created BannerCarousel component with auto-slide (5s interval), dot indicators, prev/next arrows on hover, smooth CSS transitions, responsive design
- Created CekTransaksi component with transaction code input, status display (pending/paid/processing/completed/cancelled), product/variant/buyer details
- Updated AdminPanel with two new tabs: Theme tab (mode toggle, color pickers with presets, live preview) and Banner tab (CRUD with image upload/URL, enable/disable, ordering)
- Updated globals.css with dark mode CSS variable overrides, CSS custom properties for theme colors (--theme-primary, --theme-bg, --theme-accent, etc.), and theme-aware neubrutalism utility classes
- Updated page.tsx to include ThemeProvider, BannerCarousel, CekTransaksi view, and fetchBanners
- Updated StoreHeader with "Cek Transaksi" button using Search icon
- Updated StoreFooter with "Cek Status Transaksi" quick link
- Updated MarqueeBanner to use theme CSS variables instead of hardcoded colors
- Build: `next build` completed successfully with all 18 API routes
- Lint: `bun run lint` passes with zero errors

Stage Summary:
- Theme Settings: Admin can toggle light/dark mode, customize primary/background/accent colors with color picker + preset swatches, live preview in admin panel, changes auto-apply via CSS custom properties
- Banner Carousel: Admin can add multiple banners with image URL/upload, title, link, order, enable/disable toggle; carousel auto-slides every 5s with smooth transitions, dot indicators, prev/next arrows on hover
- Transaction Check: Users can check transaction status via "Cek Transaksi" button in header/footer; enter TRX-XXXXXXXX code to see order details including buyer name, product, variant, payment method, status with colored badges
