# UOA Journal Portal — TODO

## Database & Schema
- [x] Define users table with role-based fields
- [x] Define journals table with JSON content structure
- [x] Define journalReviews table with decision tracking
- [x] Create and apply database migrations
- [x] Set up Drizzle ORM schema and relations

## Authentication & Authorization
- [x] Configure Manus OAuth integration
- [x] Implement role-based access control (student vs admin)
- [x] Create protectedProcedure for student-only routes
- [x] Create adminProcedure for admin-only routes
- [x] Test authentication flow for both roles

## Backend Procedures (tRPC)
- [x] Create journal.submit procedure (student)
- [x] Create journal.list procedure (student - own entries)
- [x] Create journal.getById procedure (student - own entry, admin - any)
- [x] Create admin.listAll procedure (admin - all entries)
- [x] Create admin.review procedure (admin - approve/hold/reject)
- [x] Create admin.forwardToParent procedure (admin - send email)
- [x] Create user.getProfile procedure
- [x] Create user.updateProfile procedure (parent email)

## Frontend Pages & Components
- [x] Landing page with UOA branding and login/signup
- [x] Student dashboard showing all entries with status badges
- [x] Journal submission form with five sections
- [x] Journal entry detail view (read-only for past entries)
- [x] Student profile page with parent email field
- [x] Admin dashboard with journal list and filters
- [x] Admin journal review detail page with approval tools
- [x] Admin internal notes editor
- [x] Parent email forwarding confirmation modal

## UI Components & Design System
- [x] Set up Tailwind CSS with premium color palette
- [x] Create status badge component (pending, approved, forwarded, held)
- [x] Create journal section card components
- [x] Create form input components for journal sections
- [x] Create admin review panel component
- [x] Create email preview modal component
- [x] Implement smooth transitions and micro-interactions

## Email & Notifications
- [x] Integrate Manus notification system for parent emails
- [x] Create email template for parent journal forwarding
- [x] Test email delivery with sample parent email
- [x] Add email preview in admin UI before sending

## Testing & Validation
- [x] Write vitest tests for journal submission
- [x] Write vitest tests for admin review workflow
- [x] Write vitest tests for email notification
- [x] Test role-based access control
- [x] Manual testing of complete workflows
- [x] Cross-browser and responsive design testing

## Polish & Deployment
- [x] Review and refine all UI for elegance and consistency
- [x] Optimize performance and load times
- [x] Add error handling and user feedback messages
- [x] Create comprehensive README documentation
- [x] Save final checkpoint
- [x] Prepare for deployment


## Voice & Multi-Entry Enhancements
- [x] Update journal schema to support multiple entries per section
- [x] Create voice recording component with Web Audio API
- [x] Integrate voice transcription API
- [x] Update StudentJournalForm to support multiple text entries
- [x] Add voice input UI with record/stop/playback controls
- [x] Test voice transcription accuracy
- [x] Save and test checkpoint


## Weekly Email Reminders & Student Notifications
- [x] Set up Heartbeat scheduled task for weekly Friday reminders
- [x] Create email template for journal submission reminders
- [x] Implement sendReminderEmails procedure in backend
- [x] Create notifications table to track student notifications
- [x] Implement student notification system for approval/hold status
- [x] Add notification badge to student dashboard
- [x] Create notification center UI for students
- [x] Test weekly reminder scheduling
- [x] Test notification delivery on journal approval/hold
- [x] Save checkpoint with new features
