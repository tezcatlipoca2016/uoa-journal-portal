# Project TODO

- [x] Import all source files from uploaded uoa-journal-portal.zip
- [x] Restore vite.config.ts with tailwindcss plugin for compatibility
- [x] Fix TypeScript errors in StudentJournalForm.tsx (implicit any + content schema mismatch)
- [x] Apply database migration 0000 (users table with parentEmail column)
- [x] Apply database migration 0001 (journals + journalReviews tables)
- [x] Apply database migration 0002 (notifications table)
- [x] Verify all 4 database tables exist (users, journals, journalReviews, notifications)
- [x] Restore all pages: Home, StudentDashboard, StudentJournalForm, StudentProfile, AdminDashboard, AdminJournalReview, NotFound
- [x] Restore server features: journal router, admin journal router, notifications router
- [x] Restore database helpers in server/db.ts (journal queries, review queries, notification queries)
- [x] Verify Manus OAuth authentication (login, logout, protected routes)
- [x] Run vitest tests (8/8 passed)
- [x] Run TypeScript type check (0 errors)
- [x] Run production build (successful)
- [x] Dev server running and serving the UOA Journal Portal landing page
- [x] Add auto-save feature to StudentJournalForm (localStorage draft persistence, restore on load, save status indicator, clear on submit)
- [x] Show student name alongside student ID in AdminDashboard journal list (update getAllJournals query to join users table, update UI)
