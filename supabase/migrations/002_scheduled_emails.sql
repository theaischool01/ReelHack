-- 002_scheduled_emails.sql
-- Table to manage scheduled email automations

CREATE TABLE IF NOT EXISTS public.scheduled_emails (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    trigger_type text NOT NULL CHECK (trigger_type IN ('specific_time', 'deadline_offset')),
    scheduled_at timestamptz,
    stage smallint CHECK (stage BETWEEN 1 AND 3),
    offset_hours int, -- e.g. -24 for 24 hours before deadline, +6 for 6 hours after
    target_audience text NOT NULL DEFAULT 'all' CHECK (target_audience IN ('all', 'not_submitted', 'submitted', 'filtered')),
    target_filter jsonb DEFAULT '{}'::jsonb, -- e.g. {"category": "Student", "problem_statement": "PS01"}
    template_key text REFERENCES public.email_templates(key) ON DELETE SET NULL,
    custom_subject text,
    custom_body text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled')),
    sent_count int DEFAULT 0,
    total_target_count int DEFAULT 0,
    error_message text,
    executed_at timestamptz,
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE public.scheduled_emails ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS scheduled_emails_admin_all ON public.scheduled_emails;
CREATE POLICY scheduled_emails_admin_all ON public.scheduled_emails
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Permissions
GRANT ALL ON TABLE public.scheduled_emails TO authenticated, service_role, anon;

-- Setup pg_cron schedule to check automations every 2 minutes
SELECT cron.unschedule('process-scheduled-emails-job') WHERE EXISTS (
    SELECT 1 FROM cron.job WHERE jobname = 'process-scheduled-emails-job'
);

SELECT cron.schedule(
    'process-scheduled-emails-job',
    '*/2 * * * *',
    $$
    SELECT net.http_post(
        url := (SELECT value FROM public.app_config WHERE key = 'supabase_url') || '/functions/v1/process-automations',
        headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'apikey', (SELECT value FROM public.app_config WHERE key = 'service_role_key'),
            'Authorization', 'Bearer ' || (SELECT value FROM public.app_config WHERE key = 'service_role_key')
        ),
        body := '{}'::jsonb
    );
    $$
);
