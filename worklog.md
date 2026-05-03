---
Task ID: 1
Agent: Main Agent
Task: Update font to Bricolage, redesign admin panel with neubrutalism, update badge system

Work Log:
- Changed font from Geist/Geist_Mono to Bricolage Grotesque in layout.tsx
- Updated globals.css --font-sans and --font-mono to use --font-bricolage variable
- Updated Prisma Badge schema with new fields: gradientFrom, gradientTo, iconType, gifUrl
- Ran db:push to sync schema with database
- Updated badge API routes (POST and PUT) to handle new fields
- Updated Badge interface in Zustand store with new fields
- Added comprehensive CSS animations in globals.css: badgeGlow, badgeFloat, badgeShimmer, neu-badge-animated, neu-badge-gradient, neu-badge-gif
- Added admin-specific CSS: neu-sidebar-item, neu-admin-card, neu-admin-input, neu-admin-btn-primary/save/cancel/danger, neu-color-picker, neu-gradient-preview
- Redesigned AdminDashboard sidebar with color-coded items (each tab has unique accent color)
- Complete rewrite of BadgesTab with: icon type selector (emoji/icon URL/GIF), color mode selector (solid/gradient), dual color pickers for gradient, gradient presets, live preview panel, neubrutalism card styling
- Updated ProductCard to render badges with gradient support and GIF icon support
- Updated ProductDetail to render badges with gradient support and GIF icon support
- Converted all admin tabs from generic gray styling to full neubrutalism: ProductsTab, OrdersTab, CategoriesTab, PaymentMethodsTab, BannersTab, ThemeTab, SettingsTab, AccountStockTab, UsersTab, TelegramTab
- Updated admin layout background to neu-cream

Stage Summary:
- Font: Bricolage Grotesque is now the primary font across all pages (public + admin)
- Badge System: Fully enhanced with gradient colors, icon types (emoji/icon/GIF), custom color picker, gradient presets, live preview
- Admin Panel: Full neubrutalism UI with bold borders, hard shadows, modern color scheme, interactive sidebar with color-coded items
- Badge display: Product cards and detail pages now render badges with gradient backgrounds, GIF animated icons, and hover animations
- All changes lint-passed and API tested successfully
