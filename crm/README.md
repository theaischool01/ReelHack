# THE AI SCHOOL - AI Video Hackathon 2026 Admin CRM

A simple, fast, admin-only CRM web application built for **AI Video Hackathon 2026**.

## Tech Stack
- **Framework:** Vite + React + TypeScript
- **Styling:** Tailwind CSS (custom neo-pop brand styles matching the hackathon aesthetics)
- **Database / Auth:** `@supabase/supabase-js` with Row Level Security (RLS) & Realtime
- **Deployable:** Static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages)

## Features
- **Strict Admin Authentication:** Validates session and checks existence in `public.admins`. Unauthenticated or unauthorized users are signed out immediately.
- **Top Bar with Realtime Notification Bell:**
  - Real-time subscription to `admin_notifications` using Supabase Realtime.
  - Floating toast alerts appear instantly when new participants register or submit stages.
  - Clicking any notification marks it read and immediately opens that creator's profile.
- **Dashboard:**
  - 6 metric cards: Total Registrations, Registrations Today (IST), Stage 1/2/3 submissions count, and Never Submitted count.
  - Stage deadlines countdown in Asia/Kolkata (IST).
- **Participants Management:**
  - Filter by Status, Problem Statement (PS01–PS06), Category, and "No submission yet".
  - Search by Name, Email, or Registration ID (`TAS-XXXXXX`).
  - Stage 1, 2, 3 submission indicators.
  - Side Drawer with participant details, status & admin notes editing, submissions with signed file download links, and email history.
  - CSV Export of filtered lists.
  - Bulk Email sending to selected rows.
- **Submissions Management:**
  - Grouped by stage tabs (1, 2, 3) with review status updates (`submitted`, `reviewed`, `needs_changes`).
  - File downloads via Supabase Storage signed URLs (5 min expiry).
  - "Not submitted yet" tab per stage to easily locate pending creators.
- **Email Center:**
  - Templates list with instant enabled/disabled toggle.
  - Visual editor with HTML editing, clickable variable chips (`{{name}}`, `{{registration_id}}`, etc.), and live preview.
  - "Send test to myself" button.
  - Delivery log with status filters and one-click "Resend" for failed attempts.
- **Settings:**
  - Edit Stage 1, 2, and 3 opening and closing deadlines (enforced on the server).
  - Sender branding and reply-to configuration.

## Setup Instructions

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Populate `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
3. Install dependencies:
   ```bash
   cd crm
   npm install
   ```
4. Run locally:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```
