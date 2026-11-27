-- Supabase Migration: 001_init.sql
-- Hackathon CRM & Landing Page Backend
-- Safe migration: Uses IF NOT EXISTS and CREATE OR REPLACE

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_net";

-- 1. Tables

-- Admins table
CREATE TABLE IF NOT EXISTS public.admins (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Participants table
CREATE TABLE IF NOT EXISTS public.participants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id text UNIQUE NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL,
    category text NOT NULL CHECK (category IN ('Student', 'Content Creator', 'AI Enthusiast', 'Working Professional', 'Other')),
    organisation text,
    participation_type text NOT NULL CHECK (participation_type IN ('Individual', 'Team')),
    team_name text,
    problem_statement text NOT NULL CHECK (problem_statement IN ('PS01', 'PS02', 'PS03', 'PS04', 'PS05', 'PS06')),
    terms_accepted boolean NOT NULL DEFAULT false,
    status text NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'active', 'completed', 'dropped')),
    admin_notes text DEFAULT '',
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Unique index on lower(email)
CREATE UNIQUE INDEX IF NOT EXISTS participants_lower_email_idx ON public.participants (lower(email));

-- Submissions table
CREATE TABLE IF NOT EXISTS public.submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_id uuid NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
    stage smallint NOT NULL CHECK (stage BETWEEN 1 AND 3),
    submission_ref text UNIQUE NOT NULL,
    files jsonb NOT NULL DEFAULT '[]'::jsonb,
    media_link text,
    review_status text NOT NULL DEFAULT 'submitted' CHECK (review_status IN ('submitted', 'reviewed', 'needs_changes')),
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_participant_stage UNIQUE (participant_id, stage)
);

-- Stage deadlines table
CREATE TABLE IF NOT EXISTS public.stage_deadlines (
    stage smallint PRIMARY KEY CHECK (stage BETWEEN 1 AND 3),
    opens_at timestamptz NOT NULL,
    deadline_at timestamptz NOT NULL
);

-- Seed stage deadlines if empty
INSERT INTO public.stage_deadlines (stage, opens_at, deadline_at)
VALUES 
    (1, now(), now() + interval '7 days'),
    (2, now() + interval '7 days', now() + interval '14 days'),
    (3, now() + interval '14 days', now() + interval '21 days')
ON CONFLICT (stage) DO NOTHING;

-- Email templates table
CREATE TABLE IF NOT EXISTS public.email_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    key text UNIQUE NOT NULL,
    name text NOT NULL,
    subject text NOT NULL,
    body_html text NOT NULL,
    enabled boolean NOT NULL DEFAULT true,
    trigger_event text NOT NULL CHECK (trigger_event IN ('on_register', 'on_submission', 'before_deadline', 'after_deadline', 'manual')),
    trigger_stage smallint CHECK (trigger_stage BETWEEN 1 AND 3),
    days_offset int,
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ensure all required columns exist even if email_templates was created prior with a different schema
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'key') THEN
        ALTER TABLE public.email_templates ADD COLUMN key text UNIQUE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'name') THEN
        ALTER TABLE public.email_templates ADD COLUMN name text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'subject') THEN
        ALTER TABLE public.email_templates ADD COLUMN subject text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'body_html') THEN
        ALTER TABLE public.email_templates ADD COLUMN body_html text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'enabled') THEN
        ALTER TABLE public.email_templates ADD COLUMN enabled boolean DEFAULT true;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'trigger_event') THEN
        ALTER TABLE public.email_templates ADD COLUMN trigger_event text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'trigger_stage') THEN
        ALTER TABLE public.email_templates ADD COLUMN trigger_stage smallint;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'days_offset') THEN
        ALTER TABLE public.email_templates ADD COLUMN days_offset int;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'created_at') THEN
        ALTER TABLE public.email_templates ADD COLUMN created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL;
    END IF;
END $$;

-- Seed email templates
INSERT INTO public.email_templates (key, name, subject, body_html, enabled, trigger_event, trigger_stage, days_offset)
VALUES
(
    'registration_confirmation',
    'Registration Confirmation',
    'Welcome to AI Video Hackathon 2026 - Registration Confirmed (ID: {{registration_id}})',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #E31B23; margin-top: 0;">Welcome to AI Video Hackathon 2026!</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>Thank you for registering for the <strong>AI Video Creation Hackathon 2026</strong> organized by <strong>THE AI SCHOOL</strong>.</p>
        <div style="background-color: #f8f9fa; border-left: 4px solid #E31B23; padding: 12px 16px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; text-transform: uppercase; color: #666;">Your Registration ID</p>
            <p style="margin: 4px 0 0 0; font-size: 22px; font-weight: bold; letter-spacing: 1px;">{{registration_id}}</p>
        </div>
        <p><strong>Selected Challenge:</strong> {{problem_statement}}</p>
        {{#team_name}}<p><strong>Team:</strong> {{team_name}}</p>{{/team_name}}
        <h3>Next Steps - Stage 1: Concept to Screenplay</h3>
        <p>Get ready to write your Idea, Script, and Screenplay documents. When ready, head to the hackathon page, switch to the <em>Submit Work</em> tab, and submit your Stage 1 materials before the deadline.</p>
        <p><strong>Stage 1 Deadline:</strong> {{deadline}}</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Keep this email safe. You will need your Registration ID for all stage submissions.<br>Best regards,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'on_register',
    null,
    null
),
(
    'submission_received_s1',
    'Stage 1 Submission Received',
    'Stage 1 Received: {{submission_ref}} - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #E31B23; margin-top: 0;">Stage 1 Submission Received!</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>We have successfully received your submission for <strong>Stage 1: Concept to Screenplay</strong>.</p>
        <div style="background-color: #f8f9fa; border-left: 4px solid #1F9D55; padding: 12px 16px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; text-transform: uppercase; color: #666;">Submission Reference</p>
            <p style="margin: 4px 0 0 0; font-size: 20px; font-weight: bold;">{{submission_ref}}</p>
            <p style="margin: 4px 0 0 0; font-size: 13px; color: #555;">Registration ID: {{registration_id}}</p>
        </div>
        <p>Our review team will evaluate your screenplay and concept. In the meantime, you can begin preparing for <strong>Stage 2: Frames to Motion</strong>!</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Keep creating,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'on_submission',
    1,
    null
),
(
    'submission_received_s2',
    'Stage 2 Submission Received',
    'Stage 2 Received: {{submission_ref}} - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #E31B23; margin-top: 0;">Stage 2 Submission Received!</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>Awesome work! Your submission for <strong>Stage 2: Frames to Motion</strong> has been recorded.</p>
        <div style="background-color: #f8f9fa; border-left: 4px solid #1F9D55; padding: 12px 16px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; text-transform: uppercase; color: #666;">Submission Reference</p>
            <p style="margin: 4px 0 0 0; font-size: 20px; font-weight: bold;">{{submission_ref}}</p>
        </div>
        <p>You are now heading into the final stretch: <strong>Stage 3: Sound to Screen</strong> (editing, audio, color grading, and final 40-60s video export).</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Best regards,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'on_submission',
    2,
    null
),
(
    'submission_received_s3',
    'Stage 3 Submission Received',
    'Final Stage 3 Video Received: {{submission_ref}} - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #E31B23; margin-top: 0;">🎉 Final Submission Received!</h2>
        <p>Congratulations <strong>{{name}}</strong>,</p>
        <p>You have officially completed <strong>Stage 3: Sound to Screen</strong> of the AI Video Hackathon 2026!</p>
        <div style="background-color: #f8f9fa; border-left: 4px solid #E31B23; padding: 12px 16px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; text-transform: uppercase; color: #666;">Final Submission Reference</p>
            <p style="margin: 4px 0 0 0; font-size: 20px; font-weight: bold;">{{submission_ref}}</p>
            <p style="margin: 4px 0 0 0; font-size: 13px; color: #555;">Registration ID: {{registration_id}}</p>
        </div>
        <p>Our jury panel will evaluate all completed submissions. Standout creators will be contacted regarding results, certificates, and internship opportunities.</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Thank you for participating,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'on_submission',
    3,
    null
),
(
    'deadline_reminder_s1',
    'Stage 1 Deadline Reminder',
    'Reminder: Stage 1 Deadline Approaching - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #E31B23; margin-top: 0;">Stage 1 Deadline is in 2 Days!</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>This is a quick friendly reminder that the deadline for <strong>Stage 1: Concept to Screenplay</strong> is on <strong>{{deadline}}</strong>.</p>
        <p>We notice you haven''t submitted your Stage 1 documents yet for Registration ID <strong>{{registration_id}}</strong> ({{problem_statement}}).</p>
        <p>Make sure to upload your Idea, Script, and Screenplay documents on the hackathon submission page before the deadline.</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Best regards,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'before_deadline',
    1,
    2
),
(
    'deadline_reminder_s2',
    'Stage 2 Deadline Reminder',
    'Reminder: Stage 2 Deadline Approaching - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #E31B23; margin-top: 0;">Stage 2 Deadline is in 2 Days!</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>The deadline for <strong>Stage 2: Frames to Motion</strong> is approaching on <strong>{{deadline}}</strong>.</p>
        <p>Please submit your Key Frames, AI Prompts Report, and generated video clips or media link using your Registration ID <strong>{{registration_id}}</strong>.</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Keep prompting,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'before_deadline',
    2,
    2
),
(
    'deadline_reminder_s3',
    'Stage 3 Deadline Reminder',
    'FINAL REMINDER: Stage 3 Deadline Approaching - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #E31B23; margin-top: 0;">Final Deadline in 2 Days!</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>The finish line is here! The final deadline for <strong>Stage 3: Sound to Screen</strong> is on <strong>{{deadline}}</strong>.</p>
        <p>Ensure your final 40-60 second MP4 video and accompanying reports are submitted before the timer runs out to stay eligible for prizes and certificates.</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">You can do this!<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'before_deadline',
    3,
    2
),
(
    'deadline_missed_s1',
    'Stage 1 Deadline Missed',
    'Stage 1 Deadline Has Passed - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #64748B; margin-top: 0;">Stage 1 Deadline Has Passed</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>The deadline for Stage 1: Concept to Screenplay was <strong>{{deadline}}</strong>. We didn''t receive a submission under your Registration ID <strong>{{registration_id}}</strong>.</p>
        <p>If you encountered any technical issues or need support, please contact the hackathon organisers.</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Best regards,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'after_deadline',
    1,
    0
),
(
    'deadline_missed_s2',
    'Stage 2 Deadline Missed',
    'Stage 2 Deadline Has Passed - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #64748B; margin-top: 0;">Stage 2 Deadline Has Passed</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>The deadline for Stage 2: Frames to Motion was <strong>{{deadline}}</strong> and we have not received your submission.</p>
        <p>Please reach out if you have questions or need assistance from the organizing team.</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Best regards,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'after_deadline',
    2,
    0
),
(
    'deadline_missed_s3',
    'Stage 3 Deadline Missed',
    'Final Stage 3 Deadline Has Passed - AI Video Hackathon 2026',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #64748B; margin-top: 0;">Stage 3 Deadline Has Passed</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>The final Stage 3 deadline for AI Video Hackathon 2026 closed on <strong>{{deadline}}</strong>.</p>
        <p>Thank you for expressing interest and following along with the hackathon series. Look out for our upcoming monthly seasons!</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Warmly,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'after_deadline',
    3,
    0
),
(
    'custom_followup',
    'Custom Follow-up',
    'Update regarding your AI Video Hackathon 2026 submission',
    '<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #E31B23; margin-top: 0;">Hackathon Update</h2>
        <p>Hi <strong>{{name}}</strong>,</p>
        <p>We are writing to you regarding your registration <strong>{{registration_id}}</strong> for {{problem_statement}}.</p>
        <p>Please check your submission details or respond to this email if you have any questions.</p>
        <p style="margin-top: 30px; font-size: 13px; color: #888;">Best regards,<br><strong>THE AI SCHOOL Team</strong></p>
    </div>',
    true,
    'manual',
    null,
    null
)
ON CONFLICT (key) DO NOTHING;

-- Email log table
CREATE TABLE IF NOT EXISTS public.email_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_id uuid NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
    template_key text NOT NULL,
    stage smallint,
    to_email text NOT NULL,
    subject text NOT NULL,
    status text NOT NULL CHECK (status IN ('sent', 'failed')),
    error text,
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Unique index to prevent duplicate automated emails:
-- (participant_id, template_key, stage) WHERE status = 'sent'
-- When stage is null, PostgreSQL treat nulls as distinct unless handled.
-- In Postgres, (participant_id, template_key, COALESCE(stage, 0)) provides a rock-solid unique constraint:
CREATE UNIQUE INDEX IF NOT EXISTS email_log_unique_sent_idx 
ON public.email_log (participant_id, template_key, COALESCE(stage, 0)) 
WHERE status = 'sent';

-- Admin notifications table
CREATE TABLE IF NOT EXISTS public.admin_notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    type text NOT NULL CHECK (type IN ('new_registration', 'new_submission')),
    participant_id uuid REFERENCES public.participants(id) ON DELETE CASCADE,
    message text NOT NULL,
    is_read boolean NOT NULL DEFAULT false,
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Security & RLS Helper

-- Helper: is_admin() checks if auth.uid() is in admins table
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admins WHERE user_id = auth.uid()
  );
$$;

-- Allow authenticated users to check if their own user_id exists in admins
DO $$
BEGIN
    DROP POLICY IF EXISTS admins_select_own ON public.admins;
    CREATE POLICY admins_select_own ON public.admins
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

    DROP POLICY IF EXISTS admins_all ON public.admins;
    CREATE POLICY admins_all ON public.admins
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());
END $$;

    -- participants
    DROP POLICY IF EXISTS participants_admin_all ON public.participants;
    CREATE POLICY participants_admin_all ON public.participants FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

    -- submissions
    DROP POLICY IF EXISTS submissions_admin_all ON public.submissions;
    CREATE POLICY submissions_admin_all ON public.submissions FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

    -- stage_deadlines (admin full access, plus read for authenticated)
    DROP POLICY IF EXISTS stage_deadlines_admin_all ON public.stage_deadlines;
    CREATE POLICY stage_deadlines_admin_all ON public.stage_deadlines FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

    -- email_templates
    DROP POLICY IF EXISTS email_templates_admin_all ON public.email_templates;
    CREATE POLICY email_templates_admin_all ON public.email_templates FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

    -- email_log
    DROP POLICY IF EXISTS email_log_admin_all ON public.email_log;
    CREATE POLICY email_log_admin_all ON public.email_log FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

    -- admin_notifications
    DROP POLICY IF EXISTS admin_notifications_admin_all ON public.admin_notifications;
    CREATE POLICY admin_notifications_admin_all ON public.admin_notifications FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
END $$;

-- 3. Registration ID and Submission Ref generators

CREATE OR REPLACE FUNCTION public.generate_registration_id()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
    chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    result text := 'TAS-';
    i int;
    candidate text;
    exists_id boolean;
BEGIN
    LOOP
        candidate := 'TAS-';
        FOR i IN 1..6 LOOP
            candidate := candidate || substr(chars, floor(random() * length(chars) + 1)::int, 1);
        END LOOP;
        
        SELECT EXISTS (SELECT 1 FROM public.participants WHERE registration_id = candidate) INTO exists_id;
        IF NOT exists_id THEN
            RETURN candidate;
        END IF;
    END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_submission_ref(p_stage smallint)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
    chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    candidate text;
    i int;
    exists_ref boolean;
BEGIN
    LOOP
        candidate := 'SUB-S' || p_stage || '-';
        FOR i IN 1..6 LOOP
            candidate := candidate || substr(chars, floor(random() * length(chars) + 1)::int, 1);
        END LOOP;
        
        SELECT EXISTS (SELECT 1 FROM public.submissions WHERE submission_ref = candidate) INTO exists_ref;
        IF NOT exists_ref THEN
            RETURN candidate;
        END IF;
    END LOOP;
END;
$$;

-- 4. SECURITY DEFINER RPC Functions for Landing Page (Granted to anon)

-- Drop any previous function overloads so GRANT and CREATE are unambiguous
DROP FUNCTION IF EXISTS public.register_participant;
DROP FUNCTION IF EXISTS public.submit_stage;
DROP FUNCTION IF EXISTS public.lookup_registration;

-- RPC 1: register_participant
CREATE OR REPLACE FUNCTION public.register_participant(
    name text,
    email text,
    phone text,
    category text,
    organisation text DEFAULT NULL,
    participation_type text DEFAULT 'Individual',
    team_name text DEFAULT NULL,
    problem_statement text DEFAULT 'PS01',
    terms_accepted boolean DEFAULT false
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    clean_name text := trim(name);
    clean_email text := lower(trim(email));
    clean_phone text := regexp_replace(phone, '[\s-]', '', 'g');
    clean_team text := trim(team_name);
    clean_cat text := trim(category);
    clean_org text := nullif(trim(organisation), '');
    clean_ps text := trim(problem_statement);
    clean_type text := trim(participation_type);
    new_reg_id text;
    new_participant_id uuid;
BEGIN
    -- Validations
    IF clean_name IS NULL OR length(clean_name) < 2 THEN
        RAISE EXCEPTION 'Full name is required (at least 2 characters)';
    END IF;

    IF clean_email IS NULL OR clean_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'A valid email address is required';
    END IF;

    -- Indian 10-digit mobile validation (allowing +91, 91, or 0 prefixes)
    IF clean_phone IS NULL OR clean_phone !~* '^(\+91|91|0)?[6-9][0-9]{9}$' THEN
        RAISE EXCEPTION 'Please enter a valid 10-digit Indian mobile number';
    END IF;

    IF clean_cat NOT IN ('Student', 'Content Creator', 'AI Enthusiast', 'Working Professional', 'Other') THEN
        RAISE EXCEPTION 'Please select a valid participant category';
    END IF;

    IF clean_type NOT IN ('Individual', 'Team') THEN
        RAISE EXCEPTION 'Participation type must be Individual or Team';
    END IF;

    IF clean_type = 'Team' AND (clean_team IS NULL OR length(clean_team) < 2) THEN
        RAISE EXCEPTION 'Team name is required for team participation';
    END IF;

    IF clean_ps NOT IN ('PS01', 'PS02', 'PS03', 'PS04', 'PS05', 'PS06') THEN
        RAISE EXCEPTION 'Please select a valid problem statement (PS01 - PS06)';
    END IF;

    IF terms_accepted IS NOT TRUE THEN
        RAISE EXCEPTION 'You must accept the terms and conditions to register';
    END IF;

    -- Duplicate email check (qualify with participants.email to avoid ambiguity with parameter)
    IF EXISTS (SELECT 1 FROM public.participants p WHERE lower(p.email) = clean_email) THEN
        RAISE EXCEPTION 'This email address is already registered. If you registered previously, please use your existing Registration ID.';
    END IF;

    -- Generate Registration ID (TAS-XXXXXX)
    new_reg_id := public.generate_registration_id();

    INSERT INTO public.participants (
        registration_id,
        name,
        email,
        phone,
        category,
        organisation,
        participation_type,
        team_name,
        problem_statement,
        terms_accepted,
        status
    ) VALUES (
        new_reg_id,
        clean_name,
        clean_email,
        clean_phone,
        clean_cat,
        clean_org,
        clean_type,
        CASE WHEN clean_type = 'Team' THEN clean_team ELSE NULL END,
        clean_ps,
        true,
        'registered'
    ) RETURNING id INTO new_participant_id;

    RETURN json_build_object(
        'registrationId', new_reg_id,
        'participantId', new_participant_id
    );
END;
$$;

-- RPC 2: submit_stage
CREATE OR REPLACE FUNCTION public.submit_stage(
    registration_id text,
    email text,
    stage smallint,
    files jsonb DEFAULT '[]'::jsonb,
    media_link text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    clean_reg_id text := upper(trim(registration_id));
    clean_email text := lower(trim(email));
    v_participant public.participants%ROWTYPE;
    v_deadline public.stage_deadlines%ROWTYPE;
    v_submission_ref text;
    v_submission_id uuid;
    has_file boolean;
BEGIN
    -- Validate stage
    IF stage NOT BETWEEN 1 AND 3 THEN
        RAISE EXCEPTION 'Invalid stage number: must be 1, 2, or 3';
    END IF;

    -- Verify registration_id and email
    SELECT * INTO v_participant 
    FROM public.participants 
    WHERE participants.registration_id = clean_reg_id AND lower(participants.email) = clean_email;

    IF v_participant.id IS NULL THEN
        RAISE EXCEPTION 'Verification failed. Registration ID and registered email do not match any participant.';
    END IF;

    -- Check stage deadline
    SELECT * INTO v_deadline 
    FROM public.stage_deadlines 
    WHERE stage_deadlines.stage = submit_stage.stage;

    IF v_deadline.deadline_at IS NOT NULL AND now() > v_deadline.deadline_at THEN
        RAISE EXCEPTION 'The submission deadline for Stage % has passed (% IST). Submissions are now closed.', 
            stage, 
            to_char(v_deadline.deadline_at AT TIME ZONE 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM');
    END IF;

    IF v_deadline.opens_at IS NOT NULL AND now() < v_deadline.opens_at THEN
        RAISE EXCEPTION 'Submissions for Stage % are not open yet (Opens % IST).', 
            stage, 
            to_char(v_deadline.opens_at AT TIME ZONE 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM');
    END IF;

    -- Validate required files per stage (Single document requirement for Stage 1)
    IF stage = 1 THEN
        IF jsonb_array_length(files) < 1 THEN
            RAISE EXCEPTION 'Stage 1 requires your document (PDF or DOCX) to be uploaded.';
        END IF;
    ELSIF stage = 2 THEN
        IF jsonb_array_length(files) < 1 AND (media_link IS NULL OR trim(media_link) = '') THEN
            RAISE EXCEPTION 'Stage 2 requires your work files or a media link.';
        END IF;
    ELSIF stage = 3 THEN
        IF jsonb_array_length(files) < 1 AND (media_link IS NULL OR trim(media_link) = '') THEN
            RAISE EXCEPTION 'Stage 3 requires your video file or a media link.';
        END IF;
    END IF;

    -- Check if updating existing submission or creating new
    SELECT id, submission_ref INTO v_submission_id, v_submission_ref
    FROM public.submissions 
    WHERE submissions.participant_id = v_participant.id AND submissions.stage = submit_stage.stage;

    IF v_submission_id IS NOT NULL THEN
        -- Allow resubmission by updating
        UPDATE public.submissions
        SET files = submit_stage.files,
            media_link = nullif(trim(submit_stage.media_link), ''),
            review_status = 'submitted',
            created_at = timezone('utc'::text, now())
        WHERE id = v_submission_id;
    ELSE
        -- Generate unique submission ref
        v_submission_ref := public.generate_submission_ref(stage);

        INSERT INTO public.submissions (
            participant_id,
            stage,
            submission_ref,
            files,
            media_link,
            review_status
        ) VALUES (
            v_participant.id,
            stage,
            v_submission_ref,
            submit_stage.files,
            nullif(trim(submit_stage.media_link), ''),
            'submitted'
        ) RETURNING id INTO v_submission_id;

        -- Update participant status to active or completed
        UPDATE public.participants 
        SET status = CASE WHEN stage = 3 THEN 'completed' ELSE 'active' END
        WHERE id = v_participant.id AND status <> 'dropped';
    END IF;

    RETURN json_build_object(
        'submissionId', v_submission_ref,
        'stage', stage,
        'participantId', v_participant.id
    );
END;
$$;

-- RPC 3: lookup_registration
CREATE OR REPLACE FUNCTION public.lookup_registration(
    registration_id text,
    email text
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    clean_reg_id text := upper(trim(registration_id));
    clean_email text := lower(trim(email));
    v_ps text;
    v_name text;
BEGIN
    SELECT problem_statement, name INTO v_ps, v_name
    FROM public.participants 
    WHERE participants.registration_id = clean_reg_id 
      AND lower(participants.email) = clean_email;

    IF v_ps IS NULL THEN
        RETURN NULL;
    END IF;

    RETURN json_build_object(
        'problem_statement', v_ps,
        'name', v_name
    );
END;
$$;

-- Grant EXECUTE permissions on RPCs to anon and authenticated
GRANT EXECUTE ON FUNCTION public.register_participant(text, text, text, text, text, text, text, text, boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_stage(text, text, smallint, jsonb, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_registration(text, text) TO anon, authenticated;

-- 5. Triggers & Notification/Email Enqueueing

-- Table to securely store backend integration configuration (avoids ALTER DATABASE permission restrictions)
CREATE TABLE IF NOT EXISTS public.app_config (
    key text PRIMARY KEY,
    value text NOT NULL
);
ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS app_config_admin_all ON public.app_config;
CREATE POLICY app_config_admin_all ON public.app_config FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Central trigger function for participant registration
CREATE OR REPLACE FUNCTION public.trig_on_participant_registered()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_supabase_url text;
    v_service_key text;
    v_payload jsonb;
BEGIN
    -- 1. Insert admin notification
    INSERT INTO public.admin_notifications (type, participant_id, message)
    VALUES ('new_registration', NEW.id, 'New registration: ' || NEW.name || ' (' || NEW.registration_id || ')');

    -- 2. Enqueue registration_confirmation email via pg_net HTTP POST
    SELECT value INTO v_supabase_url FROM public.app_config WHERE key = 'supabase_url';
    IF v_supabase_url IS NULL OR v_supabase_url = '' THEN
        v_supabase_url := current_setting('app.settings.supabase_url', true);
    END IF;

    SELECT value INTO v_service_key FROM public.app_config WHERE key = 'service_role_key';
    IF v_service_key IS NULL OR v_service_key = '' THEN
        v_service_key := current_setting('app.settings.service_role_key', true);
    END IF;

    IF v_supabase_url IS NOT NULL AND v_supabase_url <> '' THEN
        v_payload := jsonb_build_object(
            'participant_id', NEW.id,
            'template_key', 'registration_confirmation'
        );

        BEGIN
            PERFORM net.http_post(
                url := rtrim(v_supabase_url, '/') || '/functions/v1/send-email',
                headers := jsonb_build_object(
                    'Content-Type', 'application/json',
                    'Authorization', 'Bearer ' || COALESCE(v_service_key, '')
                ),
                body := v_payload
            );
        EXCEPTION WHEN OTHERS THEN
            -- Do not abort registration transaction if network post fails
            RAISE WARNING 'pg_net failed to invoke send-email: %', SQLERRM;
        END;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_participant_registered ON public.participants;
CREATE TRIGGER tr_participant_registered
AFTER INSERT ON public.participants
FOR EACH ROW
EXECUTE FUNCTION public.trig_on_participant_registered();

-- Central trigger function for stage submissions
CREATE OR REPLACE FUNCTION public.trig_on_submission_created_or_updated()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_participant_name text;
    v_template_key text;
    v_supabase_url text;
    v_service_key text;
    v_payload jsonb;
BEGIN
    SELECT name INTO v_participant_name FROM public.participants WHERE id = NEW.participant_id;

    -- 1. Insert admin notification
    INSERT INTO public.admin_notifications (type, participant_id, message)
    VALUES (
        'new_submission', 
        NEW.participant_id, 
        COALESCE(v_participant_name, 'Participant') || ' submitted Stage ' || NEW.stage || ' (' || NEW.submission_ref || ')'
    );

    -- 2. Enqueue stage email
    v_template_key := 'submission_received_s' || NEW.stage;

    SELECT value INTO v_supabase_url FROM public.app_config WHERE key = 'supabase_url';
    IF v_supabase_url IS NULL OR v_supabase_url = '' THEN
        v_supabase_url := current_setting('app.settings.supabase_url', true);
    END IF;

    SELECT value INTO v_service_key FROM public.app_config WHERE key = 'service_role_key';
    IF v_service_key IS NULL OR v_service_key = '' THEN
        v_service_key := current_setting('app.settings.service_role_key', true);
    END IF;

    IF v_supabase_url IS NOT NULL AND v_supabase_url <> '' THEN
        v_payload := jsonb_build_object(
            'participant_id', NEW.participant_id,
            'template_key', v_template_key,
            'stage', NEW.stage
        );

        BEGIN
            PERFORM net.http_post(
                url := rtrim(v_supabase_url, '/') || '/functions/v1/send-email',
                headers := jsonb_build_object(
                    'Content-Type', 'application/json',
                    'Authorization', 'Bearer ' || COALESCE(v_service_key, '')
                ),
                body := v_payload
            );
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING 'pg_net failed to invoke send-email: %', SQLERRM;
        END;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_submission_created_or_updated ON public.submissions;
CREATE TRIGGER tr_submission_created_or_updated
AFTER INSERT OR UPDATE ON public.submissions
FOR EACH ROW
EXECUTE FUNCTION public.trig_on_submission_created_or_updated();

-- 6. Realtime Publication
-- Add tables to realtime publication
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.admin_notifications;
EXCEPTION WHEN duplicate_object THEN
    -- already added
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.participants;
EXCEPTION WHEN duplicate_object THEN
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.submissions;
EXCEPTION WHEN duplicate_object THEN
END $$;

-- 7. Storage Bucket & Policies for 'submissions'
-- Insert bucket if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'submissions', 
    'submissions', 
    false, 
    209715200, -- 200MB maximum
    ARRAY[
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'image/jpeg',
        'image/png',
        'application/zip',
        'application/x-zip-compressed',
        'video/mp4',
        'video/quicktime'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    public = false,
    file_size_limit = 209715200;

-- Storage RLS Policies:
-- Anon can INSERT into submissions bucket into path format {registration_id}/{stage}/...
-- Note: Known limitation: anyone knowing an ID could upload, which is acceptable because submit RPC re-verifies ID+email.
DO $$
BEGIN
    DROP POLICY IF EXISTS "Anon can upload to submissions" ON storage.objects;
    CREATE POLICY "Anon can upload to submissions"
    ON storage.objects
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        bucket_id = 'submissions'
    );

    DROP POLICY IF EXISTS "Admins have full access to submissions storage" ON storage.objects;
    CREATE POLICY "Admins have full access to submissions storage"
    ON storage.objects
    FOR ALL
    TO authenticated
    USING (
        bucket_id = 'submissions' AND public.is_admin()
    )
    WITH CHECK (
        bucket_id = 'submissions' AND public.is_admin()
    );
END $$;
