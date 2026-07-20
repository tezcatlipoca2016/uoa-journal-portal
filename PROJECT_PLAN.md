# UOA Journal Portal — Project Plan

## Overview

The Universal One Academy's International Athletics Journal Portal is a web application designed to facilitate weekly student reflections on their athletic, academic, and personal experiences. The platform provides a structured submission workflow, admin review and approval system, and parent notification capabilities.

## Architecture & Technology Stack

**Frontend:** React 19 with Tailwind CSS 4 for responsive, elegant UI
**Backend:** Express 4 with tRPC 11 for type-safe API procedures
**Database:** MySQL with Drizzle ORM for schema management
**Authentication:** Manus OAuth for secure user authentication
**Email:** Built-in notification system for parent communications
**Storage:** S3 for any file attachments (future-proofing)

## Design System & Visual Direction

The platform embodies an **elegant, premium aesthetic** befitting an international athletics academy:

- **Color Palette:** Deep navy (#0F172A) and slate tones for trust and professionalism, with accent colors (emerald green #10B981) for positive actions and approvals
- **Typography:** Clean sans-serif (Inter) with clear hierarchy and generous spacing
- **Components:** Refined shadcn/ui components with subtle shadows and smooth transitions
- **Spacing & Layout:** Generous whitespace, consistent grid alignment, and asymmetric layouts for visual interest
- **Micro-interactions:** Smooth 150–250ms transitions for modals, dropdowns, and state changes; snappy button feedback with subtle scale animations

## Database Schema

### Core Tables

**users**
- `id` (PK): Auto-increment integer
- `openId` (unique): Manus OAuth identifier
- `name`: Student or admin name
- `email`: User email
- `role`: Enum (student | admin)
- `parentEmail`: Optional parent/guardian email (students only)
- `createdAt`, `updatedAt`, `lastSignedIn`: Timestamps

**journals**
- `id` (PK): Auto-increment integer
- `studentId` (FK → users.id): Student who submitted
- `weekNumber`: Integer (e.g., 1, 2, 3)
- `submittedAt`: Timestamp of submission
- `content`: JSON object containing all five sections:
  - `sportsAndPractice`: Object with sport, schedule, performance reflection, etc.
  - `academics`: Object with classes, assignments, performance, etc.
  - `homeDormLife`: Object with living situation, well-being, nutrition, sleep, etc.
  - `communityAndSocial`: Object with community interactions, cultural adjustment, etc.
  - `overallReflection`: Object with learnings, gratitude, growth areas, etc.
- `status`: Enum (pending | approved | forwarded_to_parent | held)
- `createdAt`, `updatedAt`: Timestamps

**journalReviews**
- `id` (PK): Auto-increment integer
- `journalId` (FK → journals.id): Journal being reviewed
- `adminId` (FK → users.id): Admin performing review
- `decision`: Enum (approved | held | rejected)
- `internalNotes`: Optional text for admin notes
- `forwardedToParent`: Boolean (true if approved entry was sent to parent)
- `forwardedAt`: Timestamp when sent to parent (nullable)
- `reviewedAt`: Timestamp of review decision
- `createdAt`, `updatedAt`: Timestamps

### Relationships

- One student has many journals
- One journal has one review (one-to-one or optional)
- One admin can review many journals

## User Roles & Access Control

**Student Role:**
- Submit weekly journal entries via structured form
- View personal dashboard with all past entries and their approval statuses
- Update profile with parent/guardian email
- Cannot access admin features

**Admin Role:**
- View all submitted journals in a list
- Review individual journal entries in detail
- Approve, hold, or reject entries
- Attach internal notes to decisions
- Forward approved entries to parent email
- Cannot submit journals as a student

## Key Workflows

### Journal Submission Workflow (Student)

1. Student logs in and navigates to "Submit Journal"
2. Form displays five sections with guided prompts
3. Student fills in all sections (all required)
4. Student submits; entry is saved with `status: pending`
5. Confirmation message displayed; student redirected to dashboard

### Journal Review Workflow (Admin)

1. Admin logs in and views "Review Journals" dashboard
2. List shows all journals grouped by status (pending, approved, held, forwarded)
3. Admin clicks on a journal to view full details
4. Admin can:
   - **Approve:** Sets status to `approved`, optionally adds internal notes
   - **Hold:** Sets status to `held` with explanation
   - **Reject:** Denies entry (status remains `pending` or moves to `rejected`)
5. After approval, admin has option to "Forward to Parent"
6. If forwarding, system sends email to student's registered parent email with journal content

### Parent Notification Workflow

1. Admin approves a journal entry
2. Admin clicks "Forward to Parent" button
3. System sends email containing:
   - Student's name
   - Week number
   - Full journal entry content (all five sections)
   - Message from academy
4. Email sent to parent email on file; status updated to `forwarded_to_parent`
5. Student dashboard reflects that entry was forwarded

## Page Structure & Navigation

**Public Pages:**
- Landing page (/) — Brand introduction, login/signup links
- Login redirect — OAuth callback handler

**Student Pages (Protected):**
- Dashboard (/student/dashboard) — View all past entries and statuses
- Submit Journal (/student/journal/new) — Structured form with five sections
- View Entry (/student/journal/:id) — Read-only view of past entry
- Profile (/student/profile) — Update parent email and personal info

**Admin Pages (Protected, Admin Only):**
- Admin Dashboard (/admin/dashboard) — List all journals with filtering
- Review Entry (/admin/journal/:id) — Full entry details with review tools
- Admin Settings (/admin/settings) — Manage system (future feature)

## Implementation Phases

1. **Database Schema:** Define all tables and relationships
2. **Authentication:** Set up role-based access control
3. **Backend Procedures:** Create tRPC procedures for all CRUD operations
4. **Landing Page:** Build public-facing brand page
5. **Student Features:** Form, dashboard, profile
6. **Admin Features:** Review dashboard, approval workflow
7. **Email System:** Parent notification integration
8. **Polish & Testing:** UI refinement, workflow validation

## Success Criteria

- Students can submit complete weekly journals with all five sections
- Admin can review, approve, hold, or reject entries with internal notes
- Approved entries can be forwarded to parent emails
- Student dashboard accurately reflects entry statuses
- Role-based access prevents unauthorized access
- UI is elegant, responsive, and intuitive
- All workflows are smooth and error-free
