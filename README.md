# AI Video Hackathon 2026 - Production Platform & CRM Back-Office

Organised by: **THE AI SCHOOL**  
Repository: Standalone public hackathon landing page & registration platform + Private Administrator CRM Back-Office powered by Supabase.

---

## 🏛️ Architecture Overview

The system operates on a clean, decoupled architecture:

```
                    ┌─────────────────────────────────────────────────────────┐
                    │               SUPABASE CLOUD PLATFORM                   │
                    │                                                         │
                    │  • PostgreSQL DB (Row-Level Security, RPCs, pg_net)     │
                    │  • Edge Functions (send-email, process-automations)     │
                    │  • Storage (Private 'submissions' bucket with signed URLs)│
                    │  • pg_cron (Scheduled email automation triggers)        │
                    │  • Auth (Admin-only RBAC via public.admins table)       │
                    └─────────────────▲────────────────────────▲──────────────┘
                                      │                        │
                   Database RPCs      │                        │ Authenticated Admin
                & Public Submissions  │                        │ Management Queries
                                      │                        │
       ┌──────────────────────────────┴───────┐        ┌───────┴─────────────────────────────┐
       │   PUBLIC HACKATHON WEBSITE           │        │   PRIVATE ADMIN CRM BACK-OFFICE     │
       │                                      │        │                                     │
       │   • AI_Video_Hackathon_2026.html /   │        │   • Vite + React 18 + TypeScript    │
       │     root index.html (Static Site)    │        │   • Tailwind CSS (Serif typography) │
       │   • Problem Statements & Schedule    │        │   • Dashboard & Live IST metrics    │
       │   • Candidate Registration Form      │        │   • Participants Management         │
       │   • Single-Doc Stage 1/2/3 Uploads   │        │   • Stage Submission Reviews        │
       │   • Access: Public / Anyone          │        │   • Day 1-10 Email Scheduler        │
       │                                      │        │   • Access: Admin Accounts Only     │
       └──────────────────────────────────────┘        └─────────────────────────────────────┘
```

1. **Public Website (`AI_Video_Hackathon_2026.html` / root `index.html`)**:
   - Single-page responsive static site for hackathon participants.
   - Allows users to explore problem statements, register, and submit their work across Stage 1, Stage 2, and Stage 3.
   - Interacts with Supabase strictly via secure `SECURITY DEFINER` stored procedures (`register_participant`, `submit_stage`, `lookup_registration`), completely protecting table data from public read access.

2. **Admin CRM Back-Office (`crm/`)**:
   - High-contrast, serif-styled operational back-office for administrators.
   - Real-time IST metrics, candidate directory with search/filters/drawers/CSV export, submission file downloads via 300-second private signed URLs, and an automated email scheduling engine.
   - Protected by Supabase Auth and Row Level Security: only users whose UUID is verified in `public.admins` can sign in and query data.

3. **Supabase Edge Functions & Automation**:
   - `send-email`: Direct Hostinger SMTP email dispatch with automated HTML templating and delivery tracking in `public.email_log`.
   - `process-automations`: Cron-driven worker triggered by `pg_cron` every 2 minutes to evaluate queued emails in `public.scheduled_emails` and send scheduled campaign batches.

---

## 📁 Repository Structure

```
├── AI_Video_Hackathon_2026.html   # Primary public landing page & submission portal
├── index.html                     # Exact copy of landing page for root static web hosting
├── .gitignore                     # Git ignore rules (node_modules, .env, dist, temp)
├── .env.example                   # Master environment variables reference template
├── README.md                      # Complete project documentation and deployment guide
├── MANUAL_TEST_CASES.md           # 48 comprehensive Manual & API test cases with execution guide & sign-off sheet
├── supabase/
│   ├── migrations/
│   │   ├── 001_init.sql           # Schema, RLS, storage bucket, triggers & core RPCs
│   │   ├── 002_scheduled_emails.sql # Scheduled emails table, pg_cron worker & functions
│   │   └── 003_day1_to_day10_templates.sql # Pre-seeded Day 1 to Day 10 campaign templates
│   └── functions/
│       ├── send-email/            # Transactional SMTP email worker
│       ├── process-automations/   # Background scheduled email batch processor
│       └── daily-reminders/       # Daily deadline notification runner
└── crm/                           # Admin CRM web application
    ├── src/
    │   ├── components/
    │   │   ├── Dashboard.tsx      # Metrics, IST deadlines & registration overview
    │   │   ├── ParticipantsView.tsx # Candidate directory, filters, drawer, email composer
    │   │   ├── SubmissionsView.tsx  # Stage 1/2/3 review table & file download links
    │   │   ├── EmailsView.tsx     # Template editor & scheduled automations queue
    │   │   ├── SettingsView.tsx   # Hackathon stage dates & email sender config
    │   │   ├── Sidebar.tsx        # Navigation sidebar
    │   │   ├── TopBar.tsx         # Notification bell & sign-out controls
    │   │   └── Login.tsx          # Administrator authentication gateway
    │   ├── App.tsx                # App root & realtime notification listener
    │   ├── supabase.ts            # Supabase client instance & IST formatting helpers
    │   ├── types.ts               # Complete TypeScript data model
    │   └── index.css              # Typography & global styling
    ├── .env.example               # CRM environment template
    ├── package.json               # Frontend dependencies & scripts
    ├── tailwind.config.js         # Tailwind typography & branding setup
    ├── tsconfig.json              # TypeScript compiler configuration
    ├── vercel.json                # Single-page application route rewrites for Vercel
    └── vite.config.ts             # Vite build settings
```

---

## 🚀 Setup & Local Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (optional, for migrations and Edge Functions)

### 1. Configure CRM Environment
Navigate into the `crm/` directory and create your `.env` file:
```bash
cd crm
cp .env.example .env
```
Populate `.env` with your Supabase project credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
```

### 2. Install & Run CRM
```bash
npm install
npm run dev
```
The CRM back-office will run locally at `http://localhost:5173/`.

### 3. Run Public Landing Page
The landing page is pure static HTML/CSS/JS with zero build dependencies:
- Simply open `AI_Video_Hackathon_2026.html` or `index.html` in any browser or serve it using any local static file server:
```bash
npx serve .
```

---

## 🗄️ Database & Edge Functions Setup

### 1. Database Migrations
Execute the SQL files inside `supabase/migrations/` in numerical order via the Supabase Dashboard SQL Editor or Supabase CLI:
1. `001_init.sql`: Creates core tables (`participants`, `submissions`, `admins`, `email_log`, `email_templates`, `admin_notifications`, `stage_deadlines`), RLS policies, storage bucket, and server-side RPC functions.
2. `002_scheduled_emails.sql`: Sets up automated email queueing and cron triggers.
3. `003_day1_to_day10_templates.sql`: Seeds 10 responsive email campaign templates.

### 2. Create an Admin User
1. Go to Supabase Dashboard > **Authentication** > **Users** > **Add User**.
2. Create your admin user with email and password.
3. Copy the created User UID and add them to `public.admins` in SQL Editor:
```sql
INSERT INTO public.admins (user_id) 
VALUES ('<PASTE-USER-UID-HERE>')
ON CONFLICT (user_id) DO NOTHING;
```

### 3. Edge Functions Deployment & Secrets
Deploy the Edge Functions:
```bash
supabase functions deploy send-email --no-verify-jwt
supabase functions deploy process-automations --no-verify-jwt
```
Set secrets for Hostinger / SMTP email delivery:
```bash
supabase secrets set SMTP_HOST=smtp.hostinger.com
supabase secrets set SMTP_PORT=465
supabase secrets set SMTP_USER=support@theaischool.co
supabase secrets set SMTP_PASS=your-smtp-password
supabase secrets set EMAIL_FROM="THE AI SCHOOL <support@theaischool.co>"
```

---

## 🌐 Production Deployment (Vercel)

We recommend deploying two separate Vercel projects from this repository:

### Project 1: Public Hackathon Landing Page
- **Root Directory**: `.` (Repository root)
- **Framework Preset**: `Other`
- **Output Directory**: `.` (Serves `index.html` directly)
- **Environment Variables**: None required (public keys are safely embedded in the static page to connect to Supabase RPCs).

### Project 2: Administrator CRM Back-Office
- **Root Directory**: `crm`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_SUPABASE_URL` = `https://<your-project-id>.supabase.co`
  - `VITE_SUPABASE_ANON_KEY` = `<your-publishable-key>`

---

## 🔒 Security & Privacy Commitments

- **No Public Table Access**: Direct REST reads on `participants`, `submissions`, and `email_log` are forbidden for anonymous users via strict Row Level Security.
- **Private Submissions Bucket**: Candidate uploads are stored in a private Supabase Storage bucket. Access is strictly granted to administrators via time-limited (300-second) cryptographic signed URLs.
- **Zero Secrets in Code**: All SMTP credentials and service role keys are managed exclusively via Supabase Vault / Edge Function Environment Secrets.
- **Safe Environment Templates**: All `.env` files are ignored by git; only sanitized `.env.example` templates are tracked.
