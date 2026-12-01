-- Migration 004: ReelHack Season 01 Email Templates (2+11 Templates)
-- Replaces all previous templates with the 13 official templates for ReelHack Season 01
-- Organizers: UpShift | THE AI SCHOOL

-- 1. Ensure trigger_event constraint accommodates all trigger types
ALTER TABLE public.email_templates DROP CONSTRAINT IF EXISTS email_templates_trigger_event_check;
ALTER TABLE public.email_templates ADD CONSTRAINT email_templates_trigger_event_check 
    CHECK (trigger_event IN (
        'on_register', 'on_submission', 'before_deadline', 'after_deadline', 
        'daily_guidance', 'on_completion', 'results_announcement', 
        'certificate_issued', 'winner_announcement', 'internship_shortlisted', 
        'manual'
    ));

-- Add order_index and trigger_description columns if not present
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'trigger_description') THEN
        ALTER TABLE public.email_templates ADD COLUMN trigger_description text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'email_templates' AND column_name = 'order_index') THEN
        ALTER TABLE public.email_templates ADD COLUMN order_index int DEFAULT 1;
    END IF;
END $$;

-- 2. Clear all previous email templates
DELETE FROM public.email_templates;

-- 3. Insert the 13 Official ReelHack Season 01 Templates
INSERT INTO public.email_templates (order_index, key, name, trigger_description, trigger_event, trigger_stage, days_offset, subject, body_html, enabled)
VALUES
-- ============================================================================
-- 01: Registration Confirmation
-- ============================================================================
(
    1,
    'registration_confirmation',
    '01 Registration Confirmation',
    'Successful registration',
    'on_register',
    NULL,
    NULL,
    'You''re In! Welcome to ReelHack Season 01 Hackathon',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #E31B23; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">ReelHack Season 01</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">You''re In! Welcome to ReelHack Season 01</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Welcome to <strong>ReelHack Season 01 Hackathon</strong>. Your registration is confirmed.</p>
    <p style="font-size: 15px; margin: 0 0 16px 0;">Get ready to turn your ideas into creative reels using AI tools, showcase your talent and compete for exciting cash rewards and internship opportunities.</p>

    <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #E31B23; letter-spacing: 0.5px;">Your Registration Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #FEE2E2; color: #991B1B; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Participation Type:</strong> {{participation_type}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Submission Deadline:</strong> {{deadline}}</li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">What''s Next?</h3>
    <p style="font-size: 14px; margin: 0 0 8px 0;">Begin your creative journey by completing these three stages:</p>
    <ul style="padding-left: 20px; font-size: 14px; margin: 0 0 16px 0;">
        <li style="margin-bottom: 4px;"><strong>Stage 1:</strong> Concept to Screenplay</li>
        <li style="margin-bottom: 4px;"><strong>Stage 2:</strong> Frames to Motion</li>
        <li style="margin-bottom: 4px;"><strong>Stage 3:</strong> Sound to Screen</li>
    </ul>

    <p style="font-size: 14px; margin: 0 0 20px 0;">Start by exploring your selected challenge, developing your own creative concept and preparing your script and screenplay.</p>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #E31B23; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Start Your Creative Journey</a>
    </div>

    <p style="font-size: 13px; color: #4B5563; margin: 16px 0 8px 0;">Keep your Registration ID safe, as you will need it for all your stage submissions.</p>
    <p style="font-size: 14px; margin: 0 0 16px 0;">We look forward to seeing what you create!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 02: Stage 1 Submission Confirmation
-- ============================================================================
(
    2,
    'submission_received_s1',
    '02 Stage 1 Submission Confirmation',
    'Concept & screenplay submitted',
    'on_submission',
    1,
    NULL,
    'Stage 1 Submitted! Concept & Screenplay Received – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #E31B23; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Stage 1 Confirmed</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Stage 1 Submission Received!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Great job! Your Stage 1 (Concept to Screenplay) submission for <strong>ReelHack Season 01 Hackathon</strong> has been successfully received.</p>

    <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #E31B23; letter-spacing: 0.5px;">Your Submission Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #FEE2E2; color: #991B1B; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Submission Reference:</strong> {{submission_ref}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Stage:</strong> Stage 1 (Concept & Screenplay)</li>
            <li style="margin-bottom: 0;">&bull; <strong>Next Stage Deadline:</strong> {{deadline}}</li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">What''s Next?</h3>
    <p style="font-size: 14px; margin: 0 0 8px 0;">Now that your foundation is set, get ready for <strong>Stage 2: Frames to Motion</strong>.</p>
    <ul style="padding-left: 20px; font-size: 14px; margin: 0 0 16px 0;">
        <li style="margin-bottom: 4px;">Generate key visual frames using AI image generators</li>
        <li style="margin-bottom: 4px;">Animate still frames into video clips using AI motion models</li>
        <li style="margin-bottom: 4px;">Compile your initial motion clips and visual storyboard</li>
    </ul>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #E31B23; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">View Stage 2 Guidelines</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Keep pushing your creative boundaries!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 03: Stage 2 Submission Confirmation
-- ============================================================================
(
    3,
    'submission_received_s2',
    '03 Stage 2 Submission Confirmation',
    'Frames & clips submitted',
    'on_submission',
    2,
    NULL,
    'Stage 2 Submitted! Frames & Clips Received – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #E31B23; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Stage 2 Confirmed</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Stage 2 Submission Received!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Awesome progress! Your Stage 2 (Frames to Motion) submission for <strong>ReelHack Season 01 Hackathon</strong> has been successfully received.</p>

    <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #E31B23; letter-spacing: 0.5px;">Your Submission Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #FEE2E2; color: #991B1B; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Submission Reference:</strong> {{submission_ref}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Stage:</strong> Stage 2 (Frames & Motion)</li>
            <li style="margin-bottom: 0;">&bull; <strong>Final Stage Deadline:</strong> {{deadline}}</li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">What''s Next?</h3>
    <p style="font-size: 14px; margin: 0 0 8px 0;">You are now entering the final stretch &mdash; <strong>Stage 3: Sound to Screen</strong>.</p>
    <ul style="padding-left: 20px; font-size: 14px; margin: 0 0 16px 0;">
        <li style="margin-bottom: 4px;">Add AI voiceovers, sound effects, and background music</li>
        <li style="margin-bottom: 4px;">Assemble, edit, and polish your final 30&ndash;60s vertical reel (9:16)</li>
        <li style="margin-bottom: 4px;">Upload your final video link before the final submission deadline</li>
    </ul>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #E31B23; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Submit Final Reel</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Bring your vision to life and finish strong!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 04: Stage 3 Submission Confirmation
-- ============================================================================
(
    4,
    'submission_received_s3',
    '04 Stage 3 Submission Confirmation',
    'Final reel submitted',
    'on_submission',
    3,
    NULL,
    'Stage 3 Submitted! Final Reel Received – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #E31B23; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Stage 3 Confirmed</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Final Reel Received!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Congratulations! Your final Stage 3 (Sound to Screen) reel submission for <strong>ReelHack Season 01 Hackathon</strong> has been successfully received.</p>

    <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #E31B23; letter-spacing: 0.5px;">Your Submission Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #FEE2E2; color: #991B1B; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Submission Reference:</strong> {{submission_ref}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Stage:</strong> Stage 3 (Sound to Screen - Final Reel)</li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">What''s Next?</h3>
    <p style="font-size: 14px; margin: 0 0 8px 0;">Your reel has officially entered the jury evaluation phase. Our panel of creators and industry mentors will evaluate submissions based on:</p>
    <ul style="padding-left: 20px; font-size: 14px; margin: 0 0 16px 0;">
        <li style="margin-bottom: 4px;">Storytelling & Concept Depth</li>
        <li style="margin-bottom: 4px;">Visual Consistency & Motion Quality</li>
        <li style="margin-bottom: 4px;">Audio Integration & Sound Design</li>
        <li style="margin-bottom: 4px;">Overall Brand & Reel Impact</li>
    </ul>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #E31B23; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">View Hackathon Status</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Results and shortlisted participants will be announced soon. Stay tuned!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 05: Daily Engagement Emails
-- ============================================================================
(
    5,
    'daily_engagement',
    '05 Daily Engagement Emails',
    'Daily creative guidance',
    'manual',
    NULL,
    NULL,
    'Daily Creative Boost: Elevate Your AI Reel – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #E31B23; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Daily Creative Guidance</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Daily Creative Boost</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Ready to take your reel to the next level today? Here is your daily dose of creative guidance for <strong>ReelHack Season 01</strong>.</p>

    <div style="background-color: #FFF1F2; border-left: 4px solid #E31B23; padding: 14px 18px; margin: 20px 0; border-radius: 0 8px 8px 0;">
        <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #991B1B;">Today''s Creative Spotlight</p>
        <ul style="padding-left: 18px; font-size: 14px; margin: 0; color: #7F1D1D;">
            <li style="margin-bottom: 4px;">Refine your visual prompt hooks &mdash; the first 3 seconds determine viewer retention.</li>
            <li style="margin-bottom: 4px;">Maintain lighting and character consistency across generated clips.</li>
            <li style="margin-bottom: 0;">Align your video cuts tightly with the beat of your soundtrack.</li>
        </ul>
    </div>

    <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #E31B23; letter-spacing: 0.5px;">Your Hackathon Tracker</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #FEE2E2; color: #991B1B; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Current Stage:</strong> Stage {{stage}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Upcoming Deadline:</strong> {{deadline}}</li>
        </ul>
    </div>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #E31B23; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Continue Working on Your Reel</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Keep experimenting, innovating, and refining!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 06: Pending Submission Reminder
-- ============================================================================
(
    6,
    'pending_submission_reminder',
    '06 Pending Submission Reminder',
    'Participant has an incomplete stage',
    'manual',
    NULL,
    NULL,
    'Action Required: Complete Your Stage {{stage}} Submission – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #E31B23; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Pending Submission</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Action Required: Stage {{stage}} Pending</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">We noticed that your Stage {{stage}} submission for <strong>ReelHack Season 01 Hackathon</strong> is still pending.</p>

    <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #E31B23; letter-spacing: 0.5px;">Your Submission Status</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #FEE2E2; color: #991B1B; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Pending Stage:</strong> Stage {{stage}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Deadline:</strong> {{deadline}}</li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">Why Complete This Stage?</h3>
    <p style="font-size: 14px; margin: 0 0 12px 0;">Each stage submission is crucial to qualify for the final jury evaluation, cash rewards, official certificates, and exclusive internship opportunities.</p>
    <p style="font-size: 14px; margin: 0 0 16px 0;">Don''t let your creative ideas go unfinished &mdash; upload your work before the submission window closes.</p>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #E31B23; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Complete Your Submission Now</a>
    </div>

    <p style="font-size: 13px; color: #4B5563; margin: 16px 0 16px 0;">Need assistance? Our team is here to support you at <a href="mailto:support@theaischool.co" style="color: #E31B23; font-weight: 700;">support@theaischool.co</a>.</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 07: Deadline Reminder
-- ============================================================================
(
    7,
    'deadline_reminder_24h',
    '07 Deadline Reminder',
    '24 hours before the deadline',
    'manual',
    NULL,
    NULL,
    '⏰ 24 Hours Left! Submission Deadline Approaching – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #E31B23; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #DC2626; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">⏰ 24 Hours Left</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Submission Deadline Approaching!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Time is ticking! There are only <strong>24 hours left</strong> before the Stage {{stage}} submission deadline for <strong>ReelHack Season 01 Hackathon</strong>.</p>

    <div style="background-color: #FEF2F2; border: 1px solid #FECACA; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #DC2626; letter-spacing: 0.5px;">Deadline Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #FEE2E2; color: #991B1B; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Target Stage:</strong> Stage {{stage}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Submission Deadline:</strong> <span style="color: #DC2626; font-weight: 700;">{{deadline}}</span></li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">Final Checklist Before Submitting:</h3>
    <ul style="padding-left: 20px; font-size: 14px; margin: 0 0 16px 0;">
        <li style="margin-bottom: 4px;">Review your files against the stage guidelines</li>
        <li style="margin-bottom: 4px;">Check video resolution (vertical 9:16 recommended) and audio sync</li>
        <li style="margin-bottom: 4px;">Upload your files early to avoid last-minute network delays</li>
    </ul>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #DC2626; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Submit Your Work Now</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Every second counts. Put the finishing touches on your creation and lock in your submission!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 08: Deadline Missed
-- ============================================================================
(
    8,
    'deadline_missed',
    '08 Deadline Missed',
    'Submission deadline exceeded',
    'manual',
    NULL,
    NULL,
    'Deadline Missed: Stage {{stage}} Window Closed – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #6B7280; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #4B5563; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Deadline Exceeded</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Stage {{stage}} Window Closed</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">The official deadline for Stage {{stage}} of <strong>ReelHack Season 01 Hackathon</strong> has now passed.</p>

    <div style="background-color: #F3F4F6; border: 1px solid #D1D5DB; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #4B5563; letter-spacing: 0.5px;">Missed Submission Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #E5E7EB; color: #1F2937; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Stage:</strong> Stage {{stage}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Closed At:</strong> {{deadline}}</li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">What Can You Do?</h3>
    <p style="font-size: 14px; margin: 0 0 14px 0;">If you encountered technical difficulties or need emergency submission assistance, please reach out immediately to our support team with your project files and Registration ID.</p>

    <div style="text-align: center; margin: 24px 0;">
        <a href="mailto:support@theaischool.co" style="display: inline-block; background-color: #111827; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Contact Support Team</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">We encourage you to stay active in our community and continue exploring generative AI filmmaking.</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 09: Hackathon Completion
-- ============================================================================
(
    9,
    'hackathon_completion',
    '09 Hackathon Completion',
    'All three stages completed',
    'manual',
    NULL,
    NULL,
    'You Did It! Hackathon Completed – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #10B981; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #10B981; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">All 3 Stages Completed</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Outstanding Achievement!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Outstanding achievement! You have officially completed all three stages of the <strong>ReelHack Season 01 Hackathon</strong>.</p>

    <div style="background-color: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #047857; letter-spacing: 0.5px;">Your Journey Summary</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #D1FAE5; color: #065F46; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Challenge Solved:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Stages Completed:</strong> 3 of 3 (Screenplay, Motion & Sound)</li>
            <li style="margin-bottom: 0;">&bull; <strong>Status:</strong> Eligible for Jury Evaluation & Certification</li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">What''s Next?</h3>
    <p style="font-size: 14px; margin: 0 0 16px 0;">Our expert jury is reviewing all eligible reels. Your verified Certificate of Participation will be issued shortly, and shortlisted candidates for cash prizes and internships will be notified.</p>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #10B981; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">View Submission Dashboard</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Thank you for your incredible creativity, dedication, and passion throughout the hackathon.</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 10: Results Announcement
-- ============================================================================
(
    10,
    'results_announcement',
    '10 Results Announcement',
    'Results officially published',
    'manual',
    NULL,
    NULL,
    'The Results Are Live! ReelHack Season 01 Hackathon',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #8B5CF6; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #8B5CF6; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Official Results</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">ReelHack Season 01 Results Are Live!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">The moment you have been waiting for has arrived! The official results for <strong>ReelHack Season 01 Hackathon</strong> are now live.</p>

    <div style="background-color: #F5F3FF; border: 1px solid #DDD6FE; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #6D28D9; letter-spacing: 0.5px;">Hackathon Overview</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #EDE9FE; color: #5B21B6; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Selected Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Total Participants:</strong> 1,000+ Creators across India</li>
            <li style="margin-bottom: 0;">&bull; <strong>Cash Rewards & Recognitions:</strong> Formally Awarded</li>
        </ul>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Explore the full leaderboard, winning reels, and special jury mentions on our official announcement page.</p>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #8B5CF6; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Check Official Results</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Whether you won a prize or pushed your creative frontiers, thank you for being a vital part of this groundbreaking generative AI journey!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 11: Certificate Email
-- ============================================================================
(
    11,
    'certificate_email',
    '11 Certificate Email',
    'Certificate issued',
    'manual',
    NULL,
    NULL,
    'Your Certificate is Here! ReelHack Season 01 – THE AI SCHOOL',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #E5E7EB; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #0284C7; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #0284C7; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Certificate Issued</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Your Official Certificate is Here!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Congratulations on successfully participating in <strong>ReelHack Season 01 Hackathon</strong> organized by UpShift & THE AI SCHOOL!</p>

    <div style="background-color: #F0F9FF; border: 1px solid #BAE6FD; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #0369A1; letter-spacing: 0.5px;">Certificate Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Recipient:</strong> {{name}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #E0F2FE; color: #0369A1; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Issued By:</strong> UpShift | THE AI SCHOOL</li>
        </ul>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Your verified digital certificate recognizing your accomplishment and generative AI filmmaking skills is now available for download.</p>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #0284C7; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Download Your Certificate</a>
    </div>

    <p style="font-size: 13px; color: #4B5563; margin: 16px 0 16px 0;">Add it to your LinkedIn profile, portfolio, and resume to showcase your hands-on AI video skills to top companies and recruiters.</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 12: Winner Announcement
-- ============================================================================
(
    12,
    'winner_announcement',
    '12 Winner Announcement',
    'Winners officially selected',
    'manual',
    NULL,
    NULL,
    '🏆 Congratulations! You Are a Winner of ReelHack Season 01!',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #F59E0B; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #F59E0B; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #F59E0B; color: #111827; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">🏆 Official Winner</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Congratulations, Winner!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">We are thrilled to announce that your reel has been selected as an official <strong>WINNER</strong> in the <strong>ReelHack Season 01 Hackathon</strong>!</p>

    <div style="background-color: #FFFBEB; border: 1px solid #FDE68A; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #B45309; letter-spacing: 0.5px;">Winner Recognition Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Winner:</strong> {{name}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #FEF3C7; color: #92400E; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Winning Challenge:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Category:</strong> Cash Prize & Excellence Award</li>
        </ul>
    </div>

    <p style="font-size: 14px; margin: 0 0 14px 0;">Your exceptional storytelling, mastery of AI video generation tools, and creative execution set your submission apart in a highly competitive field.</p>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">Next Steps to Claim Your Prize:</h3>
    <p style="font-size: 14px; margin: 0 0 16px 0;">Our coordinator team will contact you within 24&ndash;48 hours to facilitate prize distribution and documentation.</p>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #F59E0B; color: #111827; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 800; font-size: 14px;">Claim Your Prize & Details</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">Celebrate your well-deserved victory and inspire the next wave of AI filmmakers!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
),

-- ============================================================================
-- 13: Internship Opportunity
-- ============================================================================
(
    13,
    'internship_opportunity',
    '13 Internship Opportunity',
    'Participant shortlisted',
    'manual',
    NULL,
    NULL,
    'Shortlisted! Exclusive Internship Opportunity – ReelHack Season 01',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto; padding: 24px; border: 1.5px solid #059669; border-radius: 12px; background-color: #ffffff;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 16px;">
        <tr>
            <td align="left" valign="middle" style="padding: 0;">
                <img src="https://raw.githubusercontent.com/theaischool01/ReelHack/main/assets/upshift_fox_logo.png" alt="UpShift" height="34" style="height: 34px; width: auto; display: block; border: 0;" />
            </td>
            <td align="right" valign="middle" style="padding: 0;">
                <img src="https://izyvlpzxksbbkozobchq.supabase.co/storage/v1/object/public/email-assets/the_ai_school_logo.png" alt="THE AI SCHOOL" height="24" style="height: 24px; width: auto; display: block; border: 0; margin-left: auto;" />
            </td>
        </tr>
    </table>
    <div style="border-bottom: 2px solid #059669; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="background-color: #059669; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Shortlisted Candidate</span>
        <h1 style="color: #111827; font-size: 22px; margin: 12px 0 0 0; font-weight: 800;">Exclusive Internship Opportunity!</h1>
    </div>

    <p style="font-size: 15px; margin: 0 0 14px 0;">Hi <strong>{{name}}</strong>,</p>
    <p style="font-size: 15px; margin: 0 0 14px 0;">Exciting news! Based on your outstanding performance and innovative AI reel creation in <strong>ReelHack Season 01</strong>, you have been shortlisted for an exclusive <strong>Internship Opportunity</strong> with the UpShift & THE AI SCHOOL partner network.</p>

    <div style="background-color: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #047857; letter-spacing: 0.5px;">Shortlist Details</p>
        <ul style="list-style: none; padding: 0; margin: 0; font-size: 14px;">
            <li style="margin-bottom: 6px;">&bull; <strong>Candidate:</strong> {{name}}</li>
            <li style="margin-bottom: 6px;">&bull; <strong>Registration ID:</strong> <code style="font-family: monospace; background: #D1FAE5; color: #065F46; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></li>
            <li style="margin-bottom: 6px;">&bull; <strong>Challenge Showcased:</strong> {{problem_statement}}</li>
            <li style="margin-bottom: 0;">&bull; <strong>Opportunity:</strong> AI Video Creation & Creative Tech Internship</li>
        </ul>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 8px 0; color: #111827;">What''s Next?</h3>
    <p style="font-size: 14px; margin: 0 0 16px 0;">We would love to invite you to the next phase of interaction to discuss your project, creative skills, and potential internship roles.</p>
    <p style="font-size: 14px; margin: 0 0 20px 0;">Please confirm your interest and schedule your interview slot using the link below:</p>

    <div style="text-align: center; margin: 24px 0;">
        <a href="https://theaischool.co" style="display: inline-block; background-color: #059669; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 700; font-size: 14px;">Confirm Your Internship Interest</a>
    </div>

    <p style="font-size: 14px; margin: 0 0 16px 0;">We are excited about the prospect of creating cutting-edge AI media together!</p>

    <div style="border-top: 1px solid #E5E7EB; padding-top: 16px; margin-top: 24px; font-size: 14px;">
        <p style="font-style: italic; margin: 0 0 8px 0; color: #374151;">Your Idea. Your Story. Your Creativity.</p>
        <p style="margin: 0; font-weight: 700;">Best regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #E31B23;">Team ReelHack</p>
        <p style="margin: 2px 0 0 0; font-size: 13px; color: #6B7280;">UpShift | THE AI SCHOOL</p>
    </div>
</div>',
    true
);
