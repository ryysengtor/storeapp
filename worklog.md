---
Task ID: 1
Agent: main
Task: Fix Telegram Bot system - all commands, /start, polling stability, error handling

Work Log:
- Read and analyzed all Telegram bot related files (mini-service, lib, API routes, admin tab)
- Identified root causes: no .env file for bot service, no webhook cleanup, Markdown parsing errors, no error recovery, settings cache too long
- Created .env file for bot service pointing to main DB
- Completely rewrote mini-services/telegram-bot/index.ts with major improvements
- Updated src/lib/telegram.ts with Markdown escaping and fallback to plain text
- Updated API routes for better bot status and restart capability
- Updated admin TelegramTab with restart button and settings reload
- Started bot service and verified health check working
- Verified main Next.js app running and responding

Stage Summary:
- Bot service runs on port 3002 with health check
- All commands fully implemented with Markdown escaping
- Inline keyboard navigation with Menu Utama buttons
- Webhook deletion on startup ensures getUpdates works
- Bot auto-detects settings changes (15s cache, reload-settings endpoint)
- Unrecognized commands get fallback response pointing to /start
- Non-command messages that start with TRX- auto-check as transaction codes
- Bot service can be restarted from admin panel via API
