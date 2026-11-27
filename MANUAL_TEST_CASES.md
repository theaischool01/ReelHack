# AI Video Hackathon 2026 - Comprehensive Test Cases & Execution Guide (Manual & API)

**Organised by:** THE AI SCHOOL  
**System Tested:** Public Hackathon Web Platform + Supabase Backend + Admin Back-Office CRM  
**Document Version:** 1.0 (Production Verification)  
**Timezone for All Tests:** Indian Standard Time (IST / Asia/Kolkata)

---

## 📋 Overview & Test Environment Setup

Before starting manual testing, ensure:
1. **Public Landing Page:** Running locally at `file:///.../AI_Video_Hackathon_2026.html` or served via `npx serve .` on `http://localhost:3000/`.
2. **Admin CRM Back-Office:** Running at `http://localhost:5173/`.
3. **Supabase Project:** Active at `https://izyvlpzxksbbkozobchq.supabase.co`.
4. **Admin Test Account:**
   - Email: `shirishasurigi3@gmail.com`
   - Verified in `public.admins` table.
5. **Sample Test Files:**
   - A valid PDF file (< 50MB, e.g., `test_stage1_script.pdf`).
   - An invalid format file (e.g., `.exe`, `.zip`, or text file renamed to test format validation).
   - A valid media link (e.g., YouTube unlisted or Google Drive viewable link).

---

## 📑 Test Suite Index

- [Test Suite 1: Candidate Registration Workflow (Public Site)](#test-suite-1-candidate-registration-workflow-public-site)
- [Test Suite 2: Registration Lookup & Verification](#test-suite-2-registration-lookup--verification)
- [Test Suite 3: Stage Submissions Workflow (Single Document)](#test-suite-3-stage-submissions-workflow-single-document)
- [Test Suite 4: CRM Administrator Authentication & Access Control](#test-suite-4-crm-administrator-authentication--access-control)
- [Test Suite 5: CRM Dashboard & Metrics in IST](#test-suite-5-crm-dashboard--metrics-in-ist)
- [Test Suite 6: CRM Participants Management & Drawer Operations](#test-suite-6-crm-participants-management--drawer-operations)
- [Test Suite 7: CRM Submissions Review & Private Storage Downloads](#test-suite-7-crm-submissions-review--private-storage-downloads)
- [Test Suite 8: Automated & Scheduled Email Engine (Day 1 - Day 10)](#test-suite-8-automated--scheduled-email-engine-day-1---day-10)
- [Test Suite 9: Deadlines & Server Validation Enforcement](#test-suite-9-deadlines--server-validation-enforcement)
- [Test Suite 10: Real-time Notifications & Live Sync](#test-suite-10-real-time-notifications--live-sync)
- [Test Suite 11: Candidate Public Database RPCs (API)](#test-suite-11-candidate-public-database-rpcs-api)
- [Test Suite 12: Row Level Security (RLS) & Access Control (API)](#test-suite-12-row-level-security-rls--access-control-api)
- [Test Suite 13: Supabase Storage & Signed URLs (API)](#test-suite-13-supabase-storage--signed-urls-api)
- [Test Suite 14: Edge Functions Email Processing (API)](#test-suite-14-edge-functions-email-processing-api)
- [Test Suite 15: Admin Authenticated Management Endpoints (API)](#test-suite-15-admin-authenticated-management-endpoints-api)

---

## Test Suite 1: Candidate Registration Workflow (Public Site)

### TC-REG-01: Successful Candidate Registration
- **Module:** Public Landing Page (`AI_Video_Hackathon_2026.html`)
- **Objective:** Verify a candidate can successfully register for the hackathon and receive immediate feedback.
- **Preconditions:** Public website is loaded in browser.
- **Step-by-Step Instructions:**
  1. Open the landing page and scroll to the **Register** form.
  2. Enter full name: `Test Candidate 01`.
  3. Enter email: `<your-own-test-email@gmail.com>` (use an email inbox you can monitor).
  4. Enter phone: `+91 9876543210`.
  5. Select category: `Professional` or `Student`.
  6. Select problem statement: `Problem 1: Cinematic AI Brand Story`.
  7. Click the **Register Now** button.
- **Expected Result:**
  - A success confirmation card is displayed showing:
    - Generated **Registration ID** in format `TAS26-XXXXX` (e.g., `TAS26-A1B2C`).
    - Registered name, email, and chosen challenge.
  - The form is cleared or replaced with the confirmation card.
  - Registration confirmation email arrives in the candidate's inbox within 1–2 minutes containing their Registration ID.
  - In Supabase `public.participants`, a new record exists with `status = 'registered'`.
  - In `public.email_log`, a record exists with `status = 'sent'` and `template_key = 'registration_confirmation'`.

### TC-REG-02: Duplicate Email Registration Prevention
- **Module:** Public Landing Page
- **Objective:** Ensure the system blocks multiple registrations with the same email.
- **Preconditions:** TC-REG-01 completed with `<your-own-test-email@gmail.com>`.
- **Step-by-Step Instructions:**
  1. Fill the registration form using the exact same email from TC-REG-01.
  2. Enter a different name: `Duplicate Test User`.
  3. Click **Register Now**.
- **Expected Result:**
  - Registration is rejected with a clear user notice (e.g., *"This email is already registered"* or returns existing Registration ID).
  - No duplicate row is created in `public.participants`.

### TC-REG-03: Required Field & Email Format Validation
- **Module:** Public Landing Page
- **Objective:** Verify client and server validation on malformed or missing input.
- **Step-by-Step Instructions:**
  1. Leave the name field blank and attempt submission.
  2. Enter an invalid email format (e.g., `user@`, `user@domain`).
  3. Enter an invalid phone number.
- **Expected Result:**
  - Browser/form shows required field highlights and validation alerts.
  - No network request or registration is processed until fields are valid.

---

## Test Suite 2: Registration Lookup & Verification

### TC-LOOKUP-01: Valid Registration ID Lookup
- **Module:** Public Landing Page (Submission Section)
- **Objective:** Verify that entering a valid Registration ID correctly retrieves and populates participant information.
- **Preconditions:** Have a valid Registration ID from TC-REG-01 (e.g., `TAS26-A1B2C`).
- **Step-by-Step Instructions:**
  1. Scroll to the **Stage Submissions** section of the landing page.
  2. In the "Enter Your Registration ID" field, input the ID.
  3. Click **Verify / Lookup**.
- **Expected Result:**
  - Green verification badge confirms validity.
  - Participant name, email, and chosen Problem Statement are displayed accurately.
  - The Stage submission upload fields unlock for file selection.

### TC-LOOKUP-02: Invalid Registration ID Lookup
- **Module:** Public Landing Page
- **Objective:** Verify system response to non-existent Registration ID.
- **Step-by-Step Instructions:**
  1. Input an invalid ID (e.g., `TAS26-00000` or `INVALID-ID`).
  2. Click **Verify / Lookup**.
- **Expected Result:**
  - An error banner states: *"Registration ID not found. Please check your ID or register first."*
  - The submission upload form remains locked.

---

## Test Suite 3: Stage Submissions Workflow (Single Document)

### TC-SUB-01: Stage 1 Single Document Upload & Submission
- **Module:** Public Landing Page (Stage 1)
- **Objective:** Verify that a candidate can submit Stage 1 with a single combined PDF document (Idea, Script & Screenplay).
- **Preconditions:** Valid verified Registration ID. Stage 1 submission window is open.
- **Step-by-Step Instructions:**
  1. In the Submissions section, select **Stage 1 (Idea, Script & Screenplay)**.
  2. Choose a valid PDF file (e.g., `stage1_master_script.pdf`, ~1–5 MB).
  3. (Optional) Provide media link or notes if field is present.
  4. Click **Submit Stage 1**.
- **Expected Result:**
  - File upload progress completes without HTTP 403 or RLS error.
  - A success confirmation banner displays a unique **Submission Reference** (e.g., `S1-TAS26-XXXXX`).
  - An automated confirmation email arrives at candidate's email (`Stage 1 Received: S1-...`).
  - In Supabase Storage, the file is saved under bucket `submissions` in path format `stage1/<reg_id>/...`.
  - In `public.submissions`, a row is created with `stage = 1` and `review_status = 'submitted'`.

### TC-SUB-02: Stage 1 Document Format Validation
- **Module:** Public Landing Page (Stage 1)
- **Objective:** Verify rejection of non-PDF or prohibited file formats.
- **Step-by-Step Instructions:**
  1. Select a file with extension `.exe`, `.zip`, `.mp4`, or `.docx`.
  2. Attempt to upload for Stage 1.
- **Expected Result:**
  - The file chooser or frontend validation restricts selection to `.pdf`.
  - If forced, Supabase Storage bucket policy rejects the file with an invalid MIME type error.

### TC-SUB-03: Stage 2 Style Frames & Motion Submission
- **Module:** Public Landing Page (Stage 2)
- **Objective:** Verify Stage 2 submission accepts storyboard document and media preview link.
- **Step-by-Step Instructions:**
  1. Switch to **Stage 2** in the submission form.
  2. Upload style frame document (`stage2_storyboard.pdf`).
  3. Paste a media link: `https://youtube.com/watch?v=dQw4w9WgXcQ` or a Google Drive link.
  4. Click **Submit Stage 2**.
- **Expected Result:**
  - Successful submission returns reference `S2-TAS26-XXXXX`.
  - Confirmation email for Stage 2 is logged and sent.
  - Media link is stored in `public.submissions.media_link`.

### TC-SUB-04: Stage 3 Final Cut Video Submission
- **Module:** Public Landing Page (Stage 3)
- **Objective:** Verify Stage 3 final video link and production brief upload.
- **Step-by-Step Instructions:**
  1. Switch to **Stage 3** on the portal.
  2. Upload production brief document (PDF).
  3. Paste final video link (YouTube / Vimeo / Drive).
  4. Click **Submit Stage 3**.
- **Expected Result:**
  - Successful submission returns reference `S3-TAS26-XXXXX`.
  - Stage 3 confirmation email received.

---

## Test Suite 4: CRM Administrator Authentication & Access Control

### TC-AUTH-01: Authorized Administrator Login
- **Module:** CRM Back-Office (`http://localhost:5173/`)
- **Objective:** Verify that an administrator registered in `public.admins` can log in.
- **Preconditions:** Admin email `shirishasurigi3@gmail.com` exists in Supabase Auth & `public.admins`.
- **Step-by-Step Instructions:**
  1. Navigate to `http://localhost:5173/`.
  2. Observe the login card with serif typography and TAS branding.
  3. Enter email: `shirishasurigi3@gmail.com`.
  4. Enter your admin password.
  5. Click **Sign In to CRM**.
- **Expected Result:**
  - Successfully authenticated.
  - User is redirected to the CRM **Dashboard**.
  - TopBar displays `IST (Asia/Kolkata)` badge, notifications bell, and `Sign Out` button.

### TC-AUTH-02: Non-Admin Authenticated User Blocking (RBAC)
- **Module:** CRM Back-Office
- **Objective:** Verify that a standard Supabase Auth user who is NOT in `public.admins` is strictly blocked.
- **Step-by-Step Instructions:**
  1. Create a regular user in Supabase Auth (or test with non-admin credentials).
  2. Attempt to sign in at `http://localhost:5173/`.
- **Expected Result:**
  - Authentication fails with notice: *"Not authorised: your account is not registered as an admin"*.
  - User session is immediately terminated; dashboard is not accessible.

### TC-AUTH-03: Sign Out Functionality
- **Module:** CRM Back-Office
- **Objective:** Verify clean logout and session destruction.
- **Step-by-Step Instructions:**
  1. While logged into CRM, click **Sign Out** in the TopBar.
- **Expected Result:**
  - User is returned to the Admin Login screen.
  - Refreshing the page keeps the user on the Login screen (session cleared).

---

## Test Suite 5: CRM Dashboard & Metrics in IST

### TC-DASH-01: Metric Cards Accuracy
- **Module:** CRM Dashboard (`Dashboard.tsx`)
- **Objective:** Verify all 6 metric cards reflect real database numbers.
- **Step-by-Step Instructions:**
  1. Log into CRM and navigate to **Dashboard**.
  2. Check the 6 metric cards:
     - **Total Registrations:** Should match `SELECT COUNT(*) FROM participants`.
     - **Registered Today:** Should match participants created since 00:00 IST today.
     - **Never Submitted:** Should match participants with 0 submissions across all stages.
     - **Stage 1 Submissions:** Count of `submissions` with `stage = 1`.
     - **Stage 2 Submissions:** Count of `submissions` with `stage = 2`.
     - **Stage 3 (Final Cut):** Count of `submissions` with `stage = 3`.
  3. Click the **Refresh** button in the top right.
- **Expected Result:**
  - Cards reload with accurate real-time counts.
  - Clicking on the "Never Submitted" card navigates to the **Participants** tab pre-filtered to participants with missing submissions.

### TC-DASH-02: Stage Deadlines & Countdown Timers
- **Module:** CRM Dashboard
- **Objective:** Verify stage deadline countdowns calculate remaining time accurately in IST.
- **Step-by-Step Instructions:**
  1. Inspect the "Stage Deadlines & Countdown" section on the Dashboard.
  2. Compare displayed dates and remaining hours/days against `public.stage_deadlines`.
- **Expected Result:**
  - Timers show e.g. `X days Y hours left` in yellow badge, or `Deadline Passed` in gray badge if expired.
  - All displayed opening and deadline dates are formatted in IST (`DD MMM YYYY, hh:mm A`).

---

## Test Suite 6: CRM Participants Management & Drawer Operations

### TC-PART-01: Search & Filter Directory
- **Module:** CRM Participants View (`ParticipantsView.tsx`)
- **Objective:** Verify real-time search and multi-criteria filtering.
- **Step-by-Step Instructions:**
  1. Click **Participants** in the CRM sidebar.
  2. Type a candidate name in the search bar (e.g., `Test Candidate 01`).
  3. Filter by **Problem Statement** dropdown.
  4. Filter by **Status** (`registered`, `active`, `dropped`).
- **Expected Result:**
  - Table instantly narrows down matching participants.
  - Registration ID, name, email, phone, category, and stage indicators (S1, S2, S3) render cleanly with serif styling.

### TC-PART-02: Participant Detail Drawer & Notes
- **Module:** CRM Participants View
- **Objective:** Verify candidate drawer opens, displays submission history, and allows editing admin notes.
- **Step-by-Step Instructions:**
  1. Click any row in the participants table.
  2. Verify slide-out drawer appears on the right.
  3. Review candidate details, stage submission status, and sent email logs.
  4. In the **Admin Notes** box, type: `Candidate verified. Eligible for Stage 2.`
  5. Click **Save Notes**.
  6. Close drawer and re-open the same participant.
- **Expected Result:**
  - Saved note persists in database and is visible upon re-opening.

### TC-PART-03: Export Participants CSV
- **Module:** CRM Participants View
- **Objective:** Verify CSV export generates well-formatted candidate spreadsheet.
- **Step-by-Step Instructions:**
  1. Click the **Export CSV** button above the participants table.
- **Expected Result:**
  - Browser downloads a CSV file (e.g., `participants_export_YYYY-MM-DD.csv`).
  - File opens in Excel/Google Sheets with columns: ID, Name, Email, Phone, Category, Problem Statement, Status, Created At (IST).

---

## Test Suite 7: CRM Submissions Review & Private Storage Downloads

### TC-SUB-REV-01: Stage 1 / 2 / 3 Tab Switching
- **Module:** CRM Submissions View (`SubmissionsView.tsx`)
- **Objective:** Verify submissions are correctly grouped by stage.
- **Step-by-Step Instructions:**
  1. Click **Submissions** in the sidebar.
  2. Switch between **Stage 1 (Screenplay)**, **Stage 2 (Frames & Motion)**, and **Stage 3 (Final Cut)** tabs.
  3. Click the sub-tab **"Not Submitted Yet"**.
- **Expected Result:**
  - "Submitted Work" tab displays only candidates who submitted that specific stage.
  - "Not Submitted Yet" lists all active registered candidates missing that stage's submission.

### TC-SUB-REV-02: Private File Download via Signed URL
- **Module:** CRM Submissions View
- **Objective:** Verify admin can view uploaded files without public exposure.
- **Step-by-Step Instructions:**
  1. On a submitted row, click the uploaded file button (e.g., `📄 file: stage1_master_script.pdf`).
- **Expected Result:**
  - A new browser tab opens loading the private document via a Supabase signed URL containing a token (`?token=...`).
  - Document displays or downloads properly.

### TC-SUB-REV-03: Update Review Status
- **Module:** CRM Submissions View
- **Objective:** Verify admin can grade or update submission review status.
- **Step-by-Step Instructions:**
  1. On a submission row, change the **Review Status** dropdown from `Submitted` to `Reviewed` (or `Needs Changes`).
  2. Refresh the page.
- **Expected Result:**
  - Status updates instantly to green (`Reviewed`) or yellow (`Needs Changes`).
  - New status persists upon page reload.

---

## Test Suite 8: Automated & Scheduled Email Engine (Day 1 - Day 10)

### TC-EMAIL-01: Template Preview & Personalization Variables
- **Module:** CRM Emails View (`EmailsView.tsx`)
- **Objective:** Verify that all Day 1 through Day 10 templates load with responsive preview and variable placeholders.
- **Step-by-Step Instructions:**
  1. Click **Emails** in the CRM sidebar.
  2. Under the **Email Templates** tab, click through templates:
     - `Day 1: Hackathon Kickoff & Orientation`
     - `Day 2: Scriptwriting & Prompt Architecture`
     - `Day 3: Stage 1 Final Submission Call`
     - `...`
     - `Day 10: Hackathon Wrap & Grand Finale Announcement`
  3. Check the live preview pane on the right.
- **Expected Result:**
  - Preview renders with responsive styling, `#E31B23` red headers, and dark borders.
  - Placeholders `{{name}}`, `{{registration_id}}`, and `{{problem_statement}}` appear clearly in the preview.

### TC-EMAIL-02: Send Manual Test Email
- **Module:** CRM Emails View
- **Objective:** Verify transactional SMTP email delivery via Hostinger.
- **Step-by-Step Instructions:**
  1. In the **Send Test Email** section, enter your recipient email.
  2. Select template: `Day 1: Hackathon Kickoff & Orientation`.
  3. Click **Send Test Email**.
- **Expected Result:**
  - Success alert: *"Test email sent successfully!"*
  - Within 60 seconds, check inbox for email from `THE AI SCHOOL <support@theaischool.co>`.
  - In CRM under **Sent Email Logs**, a new entry appears with `status = 'sent'`.

### TC-EMAIL-03: Schedule a Campaign Email
- **Module:** CRM Emails View (`Scheduled Automations` tab)
- **Objective:** Verify queueing a scheduled email for future automated dispatch.
- **Step-by-Step Instructions:**
  1. Switch to the **Scheduled Automations** tab.
  2. Click **+ Schedule New Email**.
  3. Select template: `Day 2: Scriptwriting & Prompt Architecture`.
  4. Select Target Audience: `All Active Participants` (or `Specific Problem Statement`).
  5. Select a future IST time (e.g., 10 minutes from current time).
  6. Click **Schedule Email**.
- **Expected Result:**
  - Modal closes and the scheduled email appears in the queue table with status `pending`.
  - Shows target recipient count, scheduled execution time in IST, and action buttons (`Run Now`, `Cancel`).

### TC-EMAIL-04: Trigger Immediate Batch Execution ("Run Now")
- **Module:** CRM Emails View (`Scheduled Automations` tab)
- **Objective:** Verify manual execution trigger of a queued email campaign.
- **Step-by-Step Instructions:**
  1. On the scheduled pending email created in TC-EMAIL-03, click **▶ Run Now**.
  2. Confirm the prompt dialog.
- **Expected Result:**
  - Status transitions to `processing`, then `completed`.
  - Sent count updates (e.g., `Sent: 1/1`).
  - Recipients receive the email, and entries appear in `public.email_log`.

---

## Test Suite 9: Deadlines & Server Validation Enforcement

### TC-DEADLINE-01: Update Stage Deadline in Settings
- **Module:** CRM Settings View (`SettingsView.tsx`)
- **Objective:** Verify admin can adjust stage opening and deadline dates.
- **Step-by-Step Instructions:**
  1. Click **Settings** in the CRM sidebar.
  2. In the **Stage Deadlines** section, modify Stage 1's `Deadline At` date/time.
  3. Click **Save Settings**.
  4. Return to **Dashboard**.
- **Expected Result:**
  - Green success notice: *"Stage deadlines saved successfully!"*
  - Dashboard countdown timer updates to reflect the new deadline immediately.

### TC-DEADLINE-02: Server-Side Rejection of Submissions Past Deadline
- **Module:** Public Landing Page (Stage Submission)
- **Objective:** Verify that the PostgreSQL database RPC `submit_stage` strictly rejects submissions if the current time is past `deadline_at`.
- **Preconditions:** Stage deadline set to a past timestamp in Settings.
- **Step-by-Step Instructions:**
  1. Temporarily set Stage 1 deadline to a past date in Settings.
  2. Go to the public landing page and attempt to submit Stage 1.
- **Expected Result:**
  - Submission is blocked by the server RPC with error message: *"Stage 1 submission deadline has passed (Deadline: ... IST)"*.
  - No record is created in `public.submissions`.

---

## Test Suite 10: Real-time Notifications & Live Sync

### TC-NOTIF-01: Real-time Admin Notification on Registration
- **Module:** CRM TopBar (`TopBar.tsx`) + Public Site
- **Objective:** Verify that a new candidate registration produces an instant real-time notification in the CRM without page reload.
- **Step-by-Step Instructions:**
  1. Keep the CRM open in one browser window.
  2. Open the public landing page in an Incognito/separate window.
  3. Submit a new candidate registration.
  4. Observe the CRM window.
- **Expected Result:**
  - The notification bell in the CRM increments with a red unread badge (`1`).
  - Clicking the bell opens the dropdown showing: *"New registration: [Candidate Name] ([ID]) for [Challenge]"*.
  - Clicking the notification navigates to the candidate or marks it as read.

### TC-NOTIF-02: Real-time Notification on Stage Submission
- **Module:** CRM TopBar + Public Site
- **Objective:** Verify live alert when a participant submits a stage.
- **Step-by-Step Instructions:**
  1. With CRM open, complete a Stage 1 submission on the public website.
  2. Observe the CRM window.
- **Expected Result:**
  - Notification arrives: *"New submission: [Candidate Name] submitted Stage 1"*.
  - TopBar badge updates instantly.

---



---

## 🔑 Environment & Header Definitions

| Key Name | Header / Parameter | Description |
|---|---|---|
| `ANON_KEY` | `apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC` | Public publishable anon key used by candidate frontend. |
| `BEARER_AUTH` | `Authorization: Bearer <USER_JWT_TOKEN>` | Bearer token obtained after logging in as admin. |
| `SERVICE_KEY` | `Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>` | (Edge Functions / Internal triggers only). |
| `CONTENT_TYPE` | `Content-Type: application/json` | Required for all JSON payloads. |

---

## 📑 API Test Suite Index

- [Suite 1: Candidate Public RPC Endpoints](#suite-1-candidate-public-rpc-endpoints)
  - `API-RPC-01`: Register Candidate (`POST /rest/v1/rpc/register_participant`)
  - `API-RPC-02`: Duplicate Registration Handling
  - `API-RPC-03`: Lookup Registration by ID (`POST /rest/v1/rpc/lookup_registration`)
  - `API-RPC-04`: Lookup Non-Existent Registration ID
  - `API-RPC-05`: Submit Stage Work (`POST /rest/v1/rpc/submit_stage`)
  - `API-RPC-06`: Submit Stage Past Deadline (Validation Rejection)
  - `API-RPC-07`: Check Admin Status (`POST /rest/v1/rpc/check_is_admin`)
- [Suite 2: Row Level Security (RLS) & Unauthorized Access Controls](#suite-2-row-level-security-rls--unauthorized-access-controls)
  - `API-SEC-01`: Block Anonymous `SELECT` on `public.participants`
  - `API-SEC-02`: Block Anonymous `SELECT` on `public.submissions`
  - `API-SEC-03`: Block Anonymous `SELECT` on `public.email_log`
  - `API-SEC-04`: Block Anonymous `INSERT` into `public.admins`
- [Suite 3: Supabase Storage API Endpoints](#suite-3-supabase-storage-api-endpoints)
  - `API-STO-01`: Anonymous Document Upload to `submissions` bucket
  - `API-STO-02`: Block Direct Public Anonymous Read of Stored Submissions
  - `API-STO-03`: Generate Authenticated Signed URL (`POST /storage/v1/object/sign/submissions/...`)
- [Suite 4: Edge Functions API Endpoints](#suite-4-edge-functions-api-endpoints)
  - `API-EDG-01`: Trigger Transnational Email (`POST /functions/v1/send-email`)
  - `API-EDG-02`: Process Automated Scheduled Campaigns (`POST /functions/v1/process-automations`)
- [Suite 5: Admin Authenticated Management Endpoints](#suite-5-admin-authenticated-management-endpoints)
  - `API-ADM-01`: Query Participants with Filtering & Pagination
  - `API-ADM-02`: Update Participant Admin Notes & Status
  - `API-ADM-03`: Update Submission Review Status
  - `API-ADM-04`: Queue Scheduled Email Campaign (`POST /rest/v1/scheduled_emails`)

---

## Test Suite 11: Candidate Public Database RPCs (API)

### API-RPC-01: Register Candidate
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/register_participant`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Content-Type: application/json
  Prefer: return=representation
  ```
- **Request Body:**
  ```json
  {
    "p_name": "API Test Candidate",
    "p_email": "api_test_user@example.com",
    "p_phone": "+91 9988776655",
    "p_category": "Student",
    "p_problem_statement": "Problem 1: Cinematic AI Brand Story"
  }
  ```
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/register_participant" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC" \
    -H "Content-Type: application/json" \
    -d '{
      "p_name": "API Test Candidate",
      "p_email": "api_test_user@example.com",
      "p_phone": "+91 9988776655",
      "p_category": "Student",
      "p_problem_statement": "Problem 1: Cinematic AI Brand Story"
    }'
  ```
- **Expected Response (Status 200 OK):**
  ```json
  {
    "registration_id": "TAS26-XXXXX",
    "name": "API Test Candidate",
    "email": "api_test_user@example.com",
    "problem_statement": "Problem 1: Cinematic AI Brand Story",
    "created_at": "2026-11-27T..."
  }
  ```
- **Validation Checks:**
  1. Status code is `200 OK`.
  2. `registration_id` starts with `TAS26-`.
  3. Row inserted into `public.participants`.
  4. Trigger sends transactional confirmation email via `pg_net`.

---

### API-RPC-02: Duplicate Registration Handling
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/register_participant`
- **Objective:** Verify idempotency or rejection when submitting identical email.
- **Request Body:** Same email as API-RPC-01 (`api_test_user@example.com`).
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/register_participant" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC" \
    -H "Content-Type: application/json" \
    -d '{
      "p_name": "Duplicate User",
      "p_email": "api_test_user@example.com",
      "p_phone": "+91 9988776655",
      "p_category": "Student",
      "p_problem_statement": "Problem 1: Cinematic AI Brand Story"
    }'
  ```
- **Expected Response:**
  - Status `400 Bad Request` or `409 Conflict` (or returns existing registration object with the existing `registration_id`).
  - Total count of `public.participants` for `api_test_user@example.com` remains `1`.

---

### API-RPC-03: Lookup Registration by ID
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/lookup_registration`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Content-Type: application/json
  ```
- **Request Body:**
  ```json
  {
    "search_id": "TAS26-XXXXX"
  }
  ```
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/lookup_registration" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC" \
    -H "Content-Type: application/json" \
    -d '{"search_id": "TAS26-XXXXX"}'
  ```
- **Expected Response (Status 200 OK):**
  ```json
  {
    "registration_id": "TAS26-XXXXX",
    "name": "API Test Candidate",
    "email": "api_test_user@example.com",
    "problem_statement": "Problem 1: Cinematic AI Brand Story",
    "status": "registered"
  }
  ```

---

### API-RPC-04: Lookup Non-Existent Registration ID
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/lookup_registration`
- **Request Body:** `{"search_id": "NON_EXISTENT_ID"}`
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/lookup_registration" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC" \
    -H "Content-Type: application/json" \
    -d '{"search_id": "NON_EXISTENT_ID"}'
  ```
- **Expected Response:**
  - Status `200 OK` with body `null` (or `404 Not Found`).

---

### API-RPC-05: Submit Stage Work (Single Document)
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/submit_stage`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Content-Type: application/json
  ```
- **Request Body:**
  ```json
  {
    "registration_id": "TAS26-XXXXX",
    "stage": 1,
    "files": [
      {
        "key": "document",
        "storage_path": "stage1/TAS26-XXXXX/script_master.pdf",
        "filename": "script_master.pdf",
        "size": 1048576,
        "mime_type": "application/pdf"
      }
    ],
    "media_link": null
  }
  ```
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/submit_stage" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC" \
    -H "Content-Type: application/json" \
    -d '{
      "registration_id": "TAS26-XXXXX",
      "stage": 1,
      "files": [
        {
          "key": "document",
          "storage_path": "stage1/TAS26-XXXXX/script_master.pdf",
          "filename": "script_master.pdf",
          "size": 1048576,
          "mime_type": "application/pdf"
        }
      ],
      "media_link": null
    }'
  ```
- **Expected Response (Status 200 OK):**
  ```json
  {
    "submission_ref": "S1-TAS26-XXXXX",
    "stage": 1,
    "created_at": "2026-11-27T..."
  }
  ```
- **Validation Checks:**
  1. Returns `submission_ref` starting with `S1-`.
  2. Creates entry in `public.submissions`.
  3. Creates `new_submission` entry in `public.admin_notifications`.

---

### API-RPC-06: Submit Stage Past Deadline (Rejection)
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/submit_stage`
- **Objective:** Verify database server function blocks submissions when past stage deadline.
- **Preconditions:** Stage deadline set to past timestamp in `stage_deadlines`.
- **Expected Response (Status 400 Bad Request):**
  ```json
  {
    "code": "P0001",
    "message": "Stage 1 submission deadline has passed (Deadline: ... IST)"
  }
  ```

---

### API-RPC-07: Check Admin Status (`check_is_admin`)
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/rpc/check_is_admin`
- **Case A: Unauthenticated:**
  - Header: `apikey: sb_publishable_...`
  - Expected: `false`
- **Case B: Authenticated Admin (`shirishasurigi3@gmail.com`):**
  - Header: `Authorization: Bearer <ADMIN_JWT>`
  - Expected: `true`

---

## Test Suite 12: Row Level Security (RLS) & Access Control (API)

### API-SEC-01: Block Anonymous `SELECT` on `public.participants`
- **Endpoint:** `GET https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/participants?select=*`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  ```
- **cURL Command:**
  ```bash
  curl -X GET "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/participants?select=*" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC"
  ```
- **Expected Response:**
  - Status `200 OK` with empty array `[]` (RLS policy returns 0 rows to unauthorized users).
  - Direct candidate data is **never leaked** via public REST API.

---

### API-SEC-02: Block Anonymous `SELECT` on `public.submissions`
- **Endpoint:** `GET https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/submissions?select=*`
- **cURL Command:**
  ```bash
  curl -X GET "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/submissions?select=*" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC"
  ```
- **Expected Response:**
  - Status `200 OK` with empty array `[]`.

---

### API-SEC-03: Block Anonymous `SELECT` on `public.email_log`
- **Endpoint:** `GET https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/email_log?select=*`
- **cURL Command:**
  ```bash
  curl -X GET "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/email_log?select=*" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC"
  ```
- **Expected Response:**
  - Status `200 OK` with empty array `[]`.

---

### API-SEC-04: Block Anonymous `INSERT` into `public.admins`
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/admins`
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/admins" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC" \
    -H "Content-Type: application/json" \
    -d '{"user_id": "00000000-0000-0000-0000-000000000000"}'
  ```
- **Expected Response:**
  - Status `401 Unauthorized` or `403 Forbidden` (`new row violates row-level security policy for table "admins"`).

---

## Test Suite 13: Supabase Storage & Signed URLs (API)

### API-STO-01: Anonymous Document Upload to `submissions` Bucket
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/submissions/stage1/TEST-ID/test_doc.pdf`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Content-Type: application/pdf
  x-upsert: true
  ```
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/submissions/stage1/TEST-ID/test_doc.pdf" \
    -H "apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC" \
    -H "Content-Type: application/pdf" \
    -H "x-upsert: true" \
    --data-binary "@test_stage1.pdf"
  ```
- **Expected Response (Status 200 OK):**
  ```json
  {
    "Id": "...",
    "Key": "submissions/stage1/TEST-ID/test_doc.pdf"
  }
  ```

---

### API-STO-02: Block Direct Public Anonymous Read of Stored Submissions
- **Endpoint:** `GET https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/submissions/stage1/TEST-ID/test_doc.pdf`
- **cURL Command:**
  ```bash
  curl -I "https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/submissions/stage1/TEST-ID/test_doc.pdf"
  ```
- **Expected Response:**
  - Status `400 Bad Request` or `404 Not Found` with message: *"Bucket is private"*.

---

### API-STO-03: Generate Authenticated Signed URL
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/sign/submissions/stage1/TEST-ID/test_doc.pdf`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Authorization: Bearer <ADMIN_JWT>
  Content-Type: application/json
  ```
- **Request Body:**
  ```json
  {
    "expiresIn": 300
  }
  ```
- **Expected Response (Status 200 OK):**
  ```json
  {
    "signedUrl": "/storage/v1/object/sign/submissions/stage1/TEST-ID/test_doc.pdf?token=eyJhbGci..."
  }
  ```
- **Verification:** Opening the signed URL downloads or renders the document. URL expires after 300 seconds.

---

## Test Suite 14: Edge Functions Email Processing (API)

### API-EDG-01: Trigger Transactional Email (`send-email`)
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/functions/v1/send-email`
- **Headers:**
  ```http
  Content-Type: application/json
  ```
- **Request Body:**
  ```json
  {
    "template_key": "day_1_orientation",
    "recipient_email": "shirishasurigi3@gmail.com",
    "participant_id": null,
    "variables": {
      "name": "API Test Admin",
      "registration_id": "TAS26-API01",
      "problem_statement": "Problem 1: Cinematic AI Brand Story"
    }
  }
  ```
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/functions/v1/send-email" \
    -H "Content-Type: application/json" \
    -d '{
      "template_key": "day_1_orientation",
      "recipient_email": "shirishasurigi3@gmail.com",
      "variables": {
        "name": "API Test Admin",
        "registration_id": "TAS26-API01",
        "problem_statement": "Problem 1: Cinematic AI Brand Story"
      }
    }'
  ```
- **Expected Response (Status 200 OK):**
  ```json
  {
    "success": true,
    "message": "Email sent successfully",
    "messageId": "<...>"
  }
  ```
- **Verification:** Email received with Day 1 template styling; row logged in `public.email_log` with `status: 'sent'`.

---

### API-EDG-02: Process Automated Scheduled Campaigns (`process-automations`)
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/functions/v1/process-automations`
- **Headers:**
  ```http
  Content-Type: application/json
  ```
- **cURL Command:**
  ```bash
  curl -X POST "https://izyvlpzxksbbkozobchq.supabase.co/functions/v1/process-automations" \
    -H "Content-Type: application/json"
  ```
- **Expected Response (Status 200 OK):**
  ```json
  {
    "success": true,
    "processed_count": 0,
    "message": "Processed 0 pending campaigns"
  }
  ```

---

## Test Suite 15: Admin Authenticated Management Endpoints (API)

### API-ADM-01: Query Participants with Filtering & Pagination
- **Endpoint:** `GET https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/participants?select=*&status=eq.registered&order=created_at.desc&limit=20`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Authorization: Bearer <ADMIN_JWT>
  ```
- **Expected Response (Status 200 OK):**
  - Returns array of participant objects matching status `registered`.

---

### API-ADM-02: Update Participant Admin Notes & Status
- **Endpoint:** `PATCH https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/participants?id=eq.<PARTICIPANT_UUID>`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Authorization: Bearer <ADMIN_JWT>
  Content-Type: application/json
  Prefer: return=representation
  ```
- **Request Body:**
  ```json
  {
    "admin_notes": "Verified candidate by API test",
    "status": "active"
  }
  ```
- **Expected Response (Status 200 OK):**
  - Returns updated participant object with modified notes and status.

---

### API-ADM-03: Update Submission Review Status
- **Endpoint:** `PATCH https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/submissions?id=eq.<SUBMISSION_UUID>`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Authorization: Bearer <ADMIN_JWT>
  Content-Type: application/json
  Prefer: return=representation
  ```
- **Request Body:**
  ```json
  {
    "review_status": "reviewed"
  }
  ```
- **Expected Response (Status 200 OK):**
  - Review status updated to `reviewed`.

---

### API-ADM-04: Queue Scheduled Email Campaign
- **Endpoint:** `POST https://izyvlpzxksbbkozobchq.supabase.co/rest/v1/scheduled_emails`
- **Headers:**
  ```http
  apikey: sb_publishable_X2YT7YUlj4bC184ApIbWtg_TaKQ90cC
  Authorization: Bearer <ADMIN_JWT>
  Content-Type: application/json
  Prefer: return=representation
  ```
- **Request Body:**
  ```json
  {
    "title": "Day 2 Campaign Automated Send",
    "trigger_type": "specific_time",
    "template_key": "day_2_scriptwriting",
    "target_audience": "all",
    "scheduled_at": "2026-12-01T10:00:00.000Z",
    "status": "pending"
  }
  ```
- **Expected Response (Status 201 Created):**
  - Returns newly created queued scheduled email record with `status: "pending"`.

---

---

## 📊 Test Execution Summary Sign-Off Sheet

| Test Case ID | Test Case Name | Status (Pass / Fail / Blocked) | Tested By | Date Tested | Notes / Observations |
|---|---|---|---|---|---|
| **TC-REG-01** | Successful Candidate Registration | | | | |
| **TC-REG-02** | Duplicate Email Prevention | | | | |
| **TC-REG-03** | Field & Format Validation | | | | |
| **TC-LOOKUP-01**| Valid Registration ID Lookup | | | | |
| **TC-LOOKUP-02**| Invalid Registration ID Lookup | | | | |
| **TC-SUB-01** | Stage 1 Single Document Upload | | | | |
| **TC-SUB-02** | Stage 1 File Format Validation | | | | |
| **TC-SUB-03** | Stage 2 Frames & Motion Submission | | | | |
| **TC-SUB-04** | Stage 3 Final Cut Video Submission | | | | |
| **TC-AUTH-01**| Authorized Admin Login | | | | |
| **TC-AUTH-02**| Non-Admin User Blocking (RBAC) | | | | |
| **TC-AUTH-03**| Admin Sign Out | | | | |
| **TC-DASH-01**| Metric Cards Accuracy | | | | |
| **TC-DASH-02**| Stage Deadlines & Countdown Timers | | | | |
| **TC-PART-01**| Search & Filter Directory | | | | |
| **TC-PART-02**| Participant Drawer & Notes | | | | |
| **TC-PART-03**| Export Participants CSV | | | | |
| **TC-SUB-REV-01**| Stage Tab Switching & Missing List | | | | |
| **TC-SUB-REV-02**| Private File Signed URL Download | | | | |
| **TC-SUB-REV-03**| Update Review Status | | | | |
| **TC-EMAIL-01**| Day 1 - Day 10 Template Previews | | | | |
| **TC-EMAIL-02**| Send Manual Test Email | | | | |
| **TC-EMAIL-03**| Schedule Email Campaign | | | | |
| **TC-EMAIL-04**| Immediate "Run Now" Execution | | | | |
| **TC-DEADLINE-01**| Update Deadlines in Settings | | | | |
| **TC-DEADLINE-02**| Server Deadline Enforcement | | | | |
| **TC-NOTIF-01**| Real-time Registration Notification| | | | |
| **TC-NOTIF-02**| Real-time Submission Notification | | | | |
| **API-RPC-01** | `/rpc/register_participant` | POST | 200 OK | | |
| **API-RPC-02** | `/rpc/register_participant` (Duplicate) | POST | 400 / 409 | | |
| **API-RPC-03** | `/rpc/lookup_registration` | POST | 200 OK | | |
| **API-RPC-04** | `/rpc/lookup_registration` (Invalid) | POST | 200 / 404 | | |
| **API-RPC-05** | `/rpc/submit_stage` | POST | 200 OK | | |
| **API-RPC-06** | `/rpc/submit_stage` (Past Deadline)| POST | 400 Bad Request | | |
| **API-RPC-07** | `/rpc/check_is_admin` | POST | 200 OK | | |
| **API-SEC-01** | `/participants` (Anon SELECT) | GET | Empty `[]` (RLS)| | |
| **API-SEC-02** | `/submissions` (Anon SELECT) | GET | Empty `[]` (RLS)| | |
| **API-SEC-03** | `/email_log` (Anon SELECT) | GET | Empty `[]` (RLS)| | |
| **API-SEC-04** | `/admins` (Anon INSERT) | POST | 401 / 403 Forbidden| | |
| **API-STO-01** | `/storage/.../submissions` Upload | POST | 200 OK | | |
| **API-STO-02** | `/storage/.../public` Direct Read | GET | 400 / 404 Blocked | | |
| **API-STO-03** | `/storage/.../sign` Signed URL | POST | 200 OK | | |
| **API-EDG-01** | `/functions/v1/send-email` | POST | 200 OK | | |
| **API-EDG-02** | `/functions/v1/process-automations`| POST | 200 OK | | |
| **API-ADM-01** | `/participants` (Admin Query) | GET | 200 OK | | |
| **API-ADM-02** | `/participants` (Admin PATCH) | PATCH| 200 OK | | |
| **API-ADM-03** | `/submissions` (Admin PATCH) | PATCH| 200 OK | | |
| **API-ADM-04** | `/scheduled_emails` (Admin POST) | POST | 201 Created | | |
