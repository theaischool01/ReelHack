export interface Participant {
  id: string;
  registration_id: string;
  name: string;
  email: string;
  phone: string;
  category: 'Student' | 'Content Creator' | 'AI Enthusiast' | 'Working Professional' | 'Other';
  organisation: string | null;
  participation_type: 'Individual' | 'Team';
  team_name: string | null;
  problem_statement: string;
  terms_accepted: boolean;
  status: 'registered' | 'active' | 'completed' | 'dropped';
  admin_notes: string;
  created_at: string;
}

export interface SubmissionFile {
  key: string;
  storage_path: string;
  filename: string;
}

export interface Submission {
  id: string;
  participant_id: string;
  stage: 1 | 2 | 3;
  submission_ref: string;
  files: SubmissionFile[];
  media_link: string | null;
  review_status: 'submitted' | 'reviewed' | 'needs_changes';
  created_at: string;
  participant?: Participant;
}

export interface StageDeadline {
  stage: 1 | 2 | 3;
  opens_at: string;
  deadline_at: string;
}

export interface EmailTemplate {
  id: string;
  key: string;
  name: string;
  subject: string;
  body_html: string;
  enabled: boolean;
  trigger_event: 'on_register' | 'on_submission' | 'before_deadline' | 'after_deadline' | 'manual';
  trigger_stage: number | null;
  days_offset: number | null;
  created_at: string;
}

export interface EmailLog {
  id: string;
  participant_id: string;
  template_key: string;
  stage: number | null;
  to_email: string;
  subject: string;
  status: 'sent' | 'failed';
  error: string | null;
  created_at: string;
}

export interface AdminNotification {
  id: string;
  type: 'new_registration' | 'new_submission';
  participant_id: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ScheduledEmail {
  id: string;
  title: string;
  trigger_type: 'specific_time' | 'deadline_offset';
  scheduled_at: string | null;
  stage: number | null;
  offset_hours: number | null;
  target_audience: 'all' | 'not_submitted' | 'submitted' | 'filtered';
  target_filter: {
    category?: string;
    problem_statement?: string;
  };
  template_key: string | null;
  custom_subject: string | null;
  custom_body: string | null;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  sent_count: number;
  total_target_count: number;
  error_message: string | null;
  executed_at: string | null;
  created_at: string;
}
