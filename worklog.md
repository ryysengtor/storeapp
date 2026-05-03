---
Task ID: 1
Agent: Main Agent
Task: Add bottom navigation, user auth system, admin users panel, dark mode improvements, and UI animations

Work Log:
- Added User model to Prisma schema with id, username, password, createdAt, updatedAt, orders[]
- Added userId field to Order model (optional, links to User)
- Ran prisma db push to update database
- Updated Zustand store with user auth state (user, userToken, isUserAuthenticated, fetchUserSession, userLogout, userOrders, fetchUserOrders)
- Added new ViewType options: 'profil', 'produk-sukses', 'login'
- Created 5 User API routes: register, login, me, my-orders, list
- Created LoginPage component with register/login tabs, neubrutalism style
- Created BottomNav component with 4 tabs: Toko, Profil, Transaksi, Sukses
- Created ProfilPage component with user info, stats, recent orders
- Created ProdukSukses component showing successful orders with account credentials/download links
- Updated CekTransaksi to remove back button (bottom nav handles navigation) and add bottom padding
- Updated ProductDetail to include userId when creating orders
- Added "Cek Status Transaksi" button on order success screen
- Updated StoreHeader with theme toggle (Sun/Moon), user avatar button, simplified admin link
- Added UsersTab to Admin Dashboard with user list and detailed transaction history per user
- Updated Order API (GET includes user relation, POST accepts userId)
- Updated Order [id] API (PUT supports userId field)
- Improved dark mode with softer colors (#1e1e2e background, #2a2a3c cards, #e4e4e8 text)
- Added smooth theme transition (0.3s ease on background-color, border-color, color, fill, stroke, box-shadow)
- Added page-enter animation (fade + slide up)
- Added loading screen with neubrutalism bounce animation
- Added safe-area-bottom padding for bottom nav
- Added pb-bottom-nav utility class
- Lint passes clean
- Dev server runs successfully

Stage Summary:
- Complete user authentication system (register/login with localStorage tokens)
- Bottom navigation bar with 4 tabs in neubrutalism mobile Android style
- User profile page with stats and order history
- Produk Sukses page with account credentials and download links
- Admin Users tab with user list and transaction history per user
- Orders linked to user accounts via userId field
- Dark mode improved with softer, more comfortable colors
- Smooth theme transitions (0.3s ease)
- Page transitions with fade+slide animations
- Loading screen with neubrutalism bounce animation
