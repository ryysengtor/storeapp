---
Task ID: 1
Agent: Main Agent
Task: Add digital products feature separate from premium app products

Work Log:
- Analyzed existing codebase: Prisma schema, API routes, store, AdminPanel, ProductList, ProductCard, ProductDetail, CekTransaksi
- Updated Prisma schema: Added `type` (default "premium") and `downloadUrl` fields to Product model
- Ran `db:push` to sync schema changes
- Updated Zustand store: Added `type` and `downloadUrl` to Product interface
- Updated products API routes (POST and PUT) to handle `type` and `downloadUrl` fields
- Updated orders/check API to include download link when product is digital AND status is "success"
- Updated orders API to include product type and downloadUrl in enriched data
- Updated order status validation to include "success" status (instead of "completed")
- Rewrote AdminPanel.tsx (delegated to subagent):
  - ProductsTab split into Premium/Digital sub-tabs
  - Type selector in product form
  - Download URL field for digital products
  - OrdersTab with proper status management (pending → processing → success)
  - Status action buttons (Proses, Sukses, Batal)
  - Product type indicator on orders
  - Download link active indicator for digital product orders
- Rewrote ProductList.tsx: Separate sections for Premium Apps and Digital Products
- Rewrote ProductCard.tsx: Digital product badge overlay
- Rewrote ProductDetail.tsx: Digital product info notice, checkout message about download
- Rewrote CekTransaksi.tsx: Download link display when status is "success", digital product info for pending/processing
- Updated seed route with 3 sample digital products
- Manually seeded digital products into database

Stage Summary:
- Product model now supports `type` (premium/digital) and `downloadUrl` fields
- Storefront shows products in two separate sections: "Aplikasi Premium" and "Produk Digital"
- Admin panel has sub-tabs for managing each product type separately
- Digital product checkout flow: user checks out → admin processes → admin marks success → user gets download link in Cek Transaksi
- Order status flow: pending → processing → success (with cancel option at each step)
- Download link only visible to user when order status is "success" for digital products
- All 9 products seeded: 6 premium + 3 digital
- Lint: No errors
