---
Task ID: 1
Agent: Main Agent
Task: Add Telegram Bot integration for real-time transaction notifications

Work Log:
- Read current project files to understand state (schema, API routes, admin dashboard, store)
- Added `telegramBotToken` and `telegramChatId` to settings API valid keys
- Created `/src/lib/telegram.ts` - Telegram helper utility with:
  - `sendTelegramNotification()` - Sends formatted notification messages
  - `testTelegramConnection()` - Tests bot token and chat ID
  - Rich Markdown message formatting with emoji status indicators
  - Support for both new transaction and status update notifications
- Created `/src/app/api/telegram/route.ts` - API endpoint for testing Telegram connection
- Integrated Telegram notifications into order creation (POST /api/orders):
  - Sends notification on new order with full transaction details
  - Fire-and-forget pattern (doesn't block response)
- Integrated Telegram notifications into order status updates (PUT /api/orders/[id]):
  - Sends notification when status changes (e.g., pending → processing → success)
  - Shows previous status → new status transition
- Added Telegram Integration tab to Admin Dashboard:
  - Status card showing connected/not configured state
  - Bot Token input (password field for security)
  - Admin Chat ID input
  - Save Settings button with success feedback
  - Test Connection button with result display
  - Step-by-step setup guide (4 steps with neubrutalism styling)
  - Notification preview showing example Telegram message
- Updated Zustand store Settings interface with telegramBotToken and telegramChatId
- Added new icons to lucide imports (Send, Bot, Check, Wifi, WifiOff)

Stage Summary:
- Full Telegram Bot integration implemented for real-time admin notifications
- Notifications sent automatically on order creation and status changes
- Admin panel has dedicated Telegram settings tab with neubrutalism design
- Settings stored in database via existing Settings model
- Fire-and-forget pattern ensures no performance impact on website
- Lint passes cleanly
