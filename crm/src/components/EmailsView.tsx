import React, { useEffect, useState } from 'react';
import { supabase, formatIST } from '../supabase';
import { EmailTemplate, EmailLog, ScheduledEmail, StageDeadline } from '../types';
import { PROBLEM_STATEMENTS, getProblemStatementLabel } from '../constants';
import { OFFICIAL_TEMPLATES } from '../defaultTemplates';

export const EmailsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'templates' | 'scheduled' | 'logs'>('templates');
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [scheduledList, setScheduledList] = useState<ScheduledEmail[]>([]);
  const [deadlines, setDeadlines] = useState<StageDeadline[]>([]);
  const [loading, setLoading] = useState(true);

  // Template Edit / Create state
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [isNewTemplate, setIsNewTemplate] = useState(false);
  const [editName, setEditName] = useState('');
  const [editKey, setEditKey] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editTrigger, setEditTrigger] = useState<string>('manual');
  const [editTriggerDescription, setEditTriggerDescription] = useState('');
  const [editStage, setEditStage] = useState<number | null>(null);
  const [editDaysOffset, setEditDaysOffset] = useState<number | null>(null);
  const [testEmailSending, setTestEmailSending] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [syncingTemplates, setSyncingTemplates] = useState(false);
  const [isOutdatedTemplates, setIsOutdatedTemplates] = useState(false);
  const [filterLogStatus, setFilterLogStatus] = useState<string>('all');
  const [resendingId, setResendingId] = useState<string | null>(null);

  // Schedule Modal & Form State
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [runningScheduleId, setRunningScheduleId] = useState<string | null>(null);
  const [schTitle, setSchTitle] = useState('');
  const [schTriggerType, setSchTriggerType] = useState<'specific_time' | 'deadline_offset'>('specific_time');
  const [schDateTime, setSchDateTime] = useState('');
  const [schStage, setSchStage] = useState<number>(1);
  const [schOffsetHours, setSchOffsetHours] = useState<number>(-24);
  const [schAudience, setSchAudience] = useState<'all' | 'not_submitted' | 'submitted' | 'filtered'>('all');
  const [schCategory, setSchCategory] = useState<string>('');
  const [schProblemStatement, setSchProblemStatement] = useState<string>('');
  const [schContentMode, setSchContentMode] = useState<'template' | 'custom'>('template');
  const [schTemplateKey, setSchTemplateKey] = useState<string>('');
  const [schCustomSubject, setSchCustomSubject] = useState<string>('');
  const [schCustomBody, setSchCustomBody] = useState<string>('');
  const [savingSchedule, setSavingSchedule] = useState(false);

  const VARIABLES = [
    '{{name}}',
    '{{registration_id}}',
    '{{problem_statement}}',
    '{{participation_type}}',
    '{{stage}}',
    '{{deadline}}',
    '{{submission_ref}}',
    '{{team_name}}',
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'templates') {
        const { data, error } = await supabase
          .from('email_templates')
          .select('*');

        if (error) {
          console.error('Error fetching email templates:', error);
          setTemplates(OFFICIAL_TEMPLATES as any);
        } else if (data && data.length > 0) {
          const hasOld = data.some(
            (t) =>
              t.key?.startsWith('day_') ||
              t.name?.includes('AI Video Hackathon 2026') ||
              (!t.name?.startsWith('0') && !t.name?.startsWith('1'))
          );
          setIsOutdatedTemplates(hasOld);

          const sorted = [...data].sort((a, b) => {
            const ordA = a.order_index ?? parseInt(a.name?.slice(0, 2) || '99', 10);
            const ordB = b.order_index ?? parseInt(b.name?.slice(0, 2) || '99', 10);
            return ordA - ordB;
          });
          setTemplates(sorted);
        } else {
          setTemplates(OFFICIAL_TEMPLATES as any);
        }
      } else if (activeTab === 'scheduled') {
        const { data: schData, error: schErr } = await supabase
          .from('scheduled_emails')
          .select('*')
          .order('created_at', { ascending: false });
        if (schErr) throw schErr;
        setScheduledList(schData || []);

        const { data: dData } = await supabase.from('stage_deadlines').select('*');
        setDeadlines(dData || []);

        // Also ensure templates are loaded for the picker
        if (templates.length === 0) {
          const { data: tData } = await supabase.from('email_templates').select('*');
          setTemplates(tData || []);
        }
      } else {
        let query = supabase
          .from('email_log')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);

        if (filterLogStatus !== 'all') {
          query = query.eq('status', filterLogStatus);
        }

        const { data, error } = await query;
        if (error) throw error;
        setLogs(data || []);
      }
    } catch (err) {
      console.error('Error fetching email data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, filterLogStatus]);

  const toggleTemplateEnabled = async (t: EmailTemplate) => {
    try {
      const { error } = await supabase
        .from('email_templates')
        .update({ enabled: !t.enabled })
        .eq('id', t.id);

      if (error) throw error;

      setTemplates((prev) =>
        prev.map((item) => (item.id === t.id ? { ...item, enabled: !t.enabled } : item))
      );
    } catch (err: any) {
      alert('Error updating template: ' + err.message);
    }
  };

  const openEditModal = (t: EmailTemplate) => {
    setIsNewTemplate(false);
    setEditingTemplate(t);
    setEditKey(t.key);
    setEditName(t.name);
    setEditSubject(t.subject);
    setEditBody(t.body_html);
    setEditTrigger(t.trigger_event);
    setEditTriggerDescription(t.trigger_description || '');
    setEditStage(t.trigger_stage);
    setEditDaysOffset(t.days_offset);
  };

  const openNewModal = () => {
    setIsNewTemplate(true);
    setEditingTemplate({} as any);
    setEditKey('custom_' + Math.random().toString(36).substring(2, 7));
    setEditName('New Custom Template');
    setEditSubject('Update regarding ReelHack Season 01');
    setEditTriggerDescription('Manual Broadcast');
    setEditBody(
      '<div style="font-family: sans-serif; padding: 20px;">\n  <h2>ReelHack Notice</h2>\n  <p>Hi {{name}},</p>\n  <p>Your message here…</p>\n</div>'
    );
    setEditTrigger('manual');
    setEditStage(null);
    setEditDaysOffset(null);
  };

  const insertVariable = (variable: string) => {
    setEditBody((prev) => prev + ' ' + variable);
  };

  const deleteTemplate = async (t: EmailTemplate) => {
    if (!confirm(`Are you sure you want to delete template "${t.name}"?`)) return;
    try {
      const { error } = await supabase.from('email_templates').delete().eq('id', t.id);
      if (error) throw error;
      fetchData();
      alert('Template deleted successfully.');
    } catch (err: any) {
      alert('Error deleting template: ' + err.message);
    }
  };

  const saveTemplate = async () => {
    setSavingTemplate(true);
    try {
      if (isNewTemplate) {
        const { error } = await supabase.from('email_templates').insert({
          key: editKey.trim().toLowerCase(),
          name: editName.trim(),
          subject: editSubject.trim(),
          body_html: editBody,
          enabled: true,
          trigger_event: editTrigger,
          trigger_description: editTriggerDescription.trim(),
          trigger_stage: editStage,
          days_offset: editDaysOffset,
        });
        if (error) throw error;
      } else if (editingTemplate) {
        const { error } = await supabase
          .from('email_templates')
          .update({
            name: editName.trim(),
            subject: editSubject.trim(),
            body_html: editBody,
            trigger_event: editTrigger,
            trigger_description: editTriggerDescription.trim(),
            trigger_stage: editStage,
            days_offset: editDaysOffset,
          })
          .eq('id', editingTemplate.id);
        if (error) throw error;
      }

      setEditingTemplate(null);
      fetchData();
      alert('Template saved successfully.');
    } catch (err: any) {
      alert('Error saving template: ' + err.message);
    } finally {
      setSavingTemplate(false);
    }
  };

  const syncOfficialTemplates = async () => {
    if (!confirm('This will replace all templates in Supabase with the official 13 ReelHack Season 01 templates. Continue?')) return;
    setSyncingTemplates(true);
    try {
      // 1. Delete all existing templates
      const { data: existing } = await supabase.from('email_templates').select('id');
      if (existing && existing.length > 0) {
        for (const row of existing) {
          await supabase.from('email_templates').delete().eq('id', row.id);
        }
      }

      // 2. Insert the 13 official ReelHack templates
      let successCount = 0;
      for (const t of OFFICIAL_TEMPLATES) {
        const payload: any = {
          key: t.key,
          name: t.name,
          subject: t.subject,
          body_html: t.body_html,
          enabled: t.enabled,
          trigger_event: t.trigger_event,
          trigger_stage: t.trigger_stage,
          days_offset: t.days_offset,
        };

        let res = await supabase.from('email_templates').insert({
          ...payload,
          trigger_description: t.trigger_description,
          order_index: t.order_index,
        });

        if (res.error) {
          res = await supabase.from('email_templates').insert(payload);
        }

        if (!res.error) {
          successCount++;
        } else {
          console.error('Failed to insert template:', t.name, res.error);
        }
      }

      alert(`Successfully synced ${successCount} of 13 ReelHack Season 01 templates to Supabase!`);
      setIsOutdatedTemplates(false);
      await fetchData();
    } catch (err: any) {
      alert('Error syncing templates: ' + err.message);
    } finally {
      setSyncingTemplates(false);
    }
  };

  // Test send to myself
  const sendTestToMyself = async () => {
    setTestEmailSending(true);
    try {
      const { data: authUser } = await supabase.auth.getUser();
      const adminEmail = authUser.user?.email;
      if (!adminEmail) throw new Error('Could not identify current admin email');

      const { data: firstPart } = await supabase
        .from('participants')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (!firstPart) {
        alert('Please register at least one participant first to test send.');
        setTestEmailSending(false);
        return;
      }

      const response = await supabase.functions.invoke('send-email', {
        body: {
          participant_id: firstPart.id,
          template_key: isNewTemplate ? 'registration_confirmation' : editingTemplate?.key,
          manual: true,
          recipient_email: adminEmail,
        },
      });

      if (response.error) {
        let errorDetail = response.error.message;
        if ((response.error as any).context) {
          try {
            const body = await (response.error as any).context.json();
            errorDetail = body.error || JSON.stringify(body);
          } catch {
            try {
              errorDetail = await (response.error as any).context.text();
            } catch {}
          }
        }
        throw new Error(errorDetail);
      }

      const data = response.data;
      if (data && data.status === 'failed') {
        alert('Email failed to deliver: ' + (data.error || 'Unknown error'));
        fetchData();
        return;
      }

      alert(`Test email sent successfully! Check your inbox and email logs.`);
      fetchData();
    } catch (err: any) {
      alert('Error sending test email: ' + err.message);
    } finally {
      setTestEmailSending(false);
    }
  };

  // Resend failed log row
  const handleResend = async (log: EmailLog) => {
    setResendingId(log.id);
    try {
      const { error } = await supabase.functions.invoke('send-email', {
        body: {
          participant_id: log.participant_id,
          template_key: log.template_key,
          stage: log.stage,
          manual: true,
        },
      });

      if (error) throw error;
      alert(`Resend attempted for ${log.to_email}.`);
      fetchData();
    } catch (err: any) {
      alert('Resend failed: ' + err.message);
    } finally {
      setResendingId(null);
    }
  };

  // Open Schedule Modal
  const openNewScheduleModal = () => {
    setSchTitle('');
    setSchTriggerType('specific_time');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    const localIso = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setSchDateTime(localIso);
    setSchStage(1);
    setSchOffsetHours(-24);
    setSchAudience('all');
    setSchCategory('');
    setSchProblemStatement('');
    setSchContentMode('template');
    setSchTemplateKey(templates[0]?.key || 'registration_confirmation');
    setSchCustomSubject('Important Update: AI Video Hackathon 2026');
    setSchCustomBody(
      '<div style="font-family: sans-serif; padding: 20px;">\n  <h2>Hackathon Update</h2>\n  <p>Hi {{name}},</p>\n  <p>Here is an important update regarding the hackathon.</p>\n  <p>Your Registration ID: <strong>{{registration_id}}</strong></p>\n</div>'
    );
    setIsScheduleModalOpen(true);
  };

  // Save Schedule Automation
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schTitle.trim()) {
      alert('Please enter a title for this automation.');
      return;
    }

    setSavingSchedule(true);
    try {
      const filterObj: Record<string, string> = {};
      if (schCategory) filterObj.category = schCategory;
      if (schProblemStatement) filterObj.problem_statement = schProblemStatement;

      const payload = {
        title: schTitle.trim(),
        trigger_type: schTriggerType,
        scheduled_at: schTriggerType === 'specific_time' ? new Date(schDateTime).toISOString() : null,
        stage: schTriggerType === 'deadline_offset' || schAudience === 'not_submitted' || schAudience === 'submitted' ? schStage : null,
        offset_hours: schTriggerType === 'deadline_offset' ? schOffsetHours : null,
        target_audience: schAudience,
        target_filter: schAudience === 'filtered' ? filterObj : {},
        template_key: schContentMode === 'template' ? schTemplateKey : null,
        custom_subject: schContentMode === 'custom' ? schCustomSubject.trim() : null,
        custom_body: schContentMode === 'custom' ? schCustomBody : null,
        status: 'pending',
      };

      const { error } = await supabase.from('scheduled_emails').insert(payload);
      if (error) throw error;

      setIsScheduleModalOpen(false);
      fetchData();
      alert('Scheduled automation created successfully! It will be evaluated continuously via background cron.');
    } catch (err: any) {
      alert('Failed to schedule automation: ' + err.message);
    } finally {
      setSavingSchedule(false);
    }
  };

  // Cancel scheduled email
  const handleCancelSchedule = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this scheduled email?')) return;
    try {
      const { error } = await supabase
        .from('scheduled_emails')
        .update({ status: 'cancelled' })
        .eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err: any) {
      alert('Error cancelling: ' + err.message);
    }
  };

  // Delete scheduled email
  const handleDeleteSchedule = async (id: string) => {
    if (!confirm('Are you sure you want to delete this automation record?')) return;
    try {
      const { error } = await supabase.from('scheduled_emails').delete().eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err: any) {
      alert('Error deleting: ' + err.message);
    }
  };

  // Run Now (manual trigger)
  const handleRunScheduleNow = async (id: string) => {
    if (!confirm('Run this automation immediately? Emails will be dispatched to all matching candidates right now.')) return;
    setRunningScheduleId(id);
    try {
      const response = await supabase.functions.invoke('process-automations', {
        body: { automation_id: id },
      });

      if (response.error) throw response.error;
      const res = response.data;
      alert(`Automation executed successfully! ${res.processed?.[0]?.sent || 0} email(s) sent.`);
      fetchData();
    } catch (err: any) {
      alert('Execution failed: ' + err.message);
    } finally {
      setRunningScheduleId(null);
    }
  };

  const getPreviewRender = () => {
    return editBody
      .replace(/{{name}}/g, 'Priya Sharma')
      .replace(/{{registration_id}}/g, 'RH-2026-9481')
      .replace(/{{problem_statement}}/g, '01 Restaurant')
      .replace(/{{participation_type}}/g, 'Individual')
      .replace(/{{stage}}/g, editStage ? String(editStage) : '1')
      .replace(/{{deadline}}/g, '30 Nov 2026, 11:59 PM IST')
      .replace(/{{submission_ref}}/g, 'SUB-S1-DEMO01')
      .replace(/{{team_name}}/g, 'Team CineAI');
  };

  const getTriggerLabel = (t: EmailTemplate) => {
    if (t.trigger_description) return t.trigger_description;
    const match = OFFICIAL_TEMPLATES.find((o) => o.key === t.key);
    return match?.trigger_description || t.trigger_event;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-gray-900 tracking-tight">Email System</h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Hostinger SMTP delivery, scheduled automations, templates & audit logs
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {activeTab === 'templates' && (
            <>
              <button
                onClick={syncOfficialTemplates}
                disabled={syncingTemplates}
                className="text-xs font-black px-3 sm:px-3.5 py-2 bg-black text-white border-2 border-black rounded-xl shadow-[2px_2px_0_#E31B23] hover:bg-gray-800 disabled:opacity-50 flex items-center gap-1.5"
                title="Sync and replace templates in Supabase with official 13 ReelHack Season 01 templates"
              >
                <span>⚡</span>
                <span>{syncingTemplates ? 'Syncing...' : 'Sync 13 ReelHack Templates'}</span>
              </button>
              <button
                onClick={openNewModal}
                className="text-xs font-bold px-3 py-2 bg-red-600 text-white border-2 border-black rounded-xl shadow-[2px_2px_0_#111] hover:bg-red-700"
              >
                + New Template
              </button>
            </>
          )}
          {activeTab === 'scheduled' && (
            <button
              onClick={openNewScheduleModal}
              className="text-xs font-bold px-4 py-2 bg-red-600 text-white border-2 border-black rounded-xl shadow-[2px_2px_0_#111] hover:bg-red-700 flex items-center gap-1.5"
            >
              <span>+</span> Schedule New Email
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 sm:gap-2 border-b-2 border-black overflow-x-auto">
        <button
          onClick={() => setActiveTab('templates')}
          className={`px-3.5 sm:px-5 py-2 sm:py-2.5 font-extrabold text-xs sm:text-sm rounded-t-xl border-t-2 border-x-2 border-black whitespace-nowrap shrink-0 ${
            activeTab === 'templates' ? 'bg-red-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Templates ({templates.length})
        </button>
        <button
          onClick={() => setActiveTab('scheduled')}
          className={`px-3.5 sm:px-5 py-2 sm:py-2.5 font-extrabold text-xs sm:text-sm rounded-t-xl border-t-2 border-x-2 border-black flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'scheduled' ? 'bg-red-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <span>Scheduled Automations</span>
          {scheduledList.filter((s) => s.status === 'pending').length > 0 && (
            <span
              className={`text-xs font-black px-1.5 py-0.5 rounded-full ${
                activeTab === 'scheduled' ? 'bg-white text-red-600' : 'bg-red-600 text-white'
              }`}
            >
              {scheduledList.filter((s) => s.status === 'pending').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-3.5 sm:px-5 py-2 sm:py-2.5 font-extrabold text-xs sm:text-sm rounded-t-xl border-t-2 border-x-2 border-black whitespace-nowrap shrink-0 ${
            activeTab === 'logs' ? 'bg-red-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Email Logs
        </button>
      </div>

      {/* Tab: Templates */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          {isOutdatedTemplates && (
            <div className="bg-amber-50 border-2 border-black rounded-xl p-4 shadow-[3px_3px_0_#111] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-extrabold text-sm text-amber-950 flex items-center gap-1.5">
                  <span>⚠️</span> Outdated Templates Detected in Database
                </h4>
                <p className="text-xs text-amber-900 mt-0.5">
                  Your Supabase database still contains previous templates (Day 1-10 or old drafts). Click below to update all templates to the official 13 ReelHack Season 01 templates.
                </p>
              </div>
              <button
                onClick={syncOfficialTemplates}
                disabled={syncingTemplates}
                className="text-xs font-black px-4 py-2 bg-red-600 text-white border-2 border-black rounded-lg shadow-[2px_2px_0_#111] hover:bg-red-700 disabled:opacity-50"
              >
                {syncingTemplates ? 'Updating Database...' : '⚡ Sync 13 Official Templates Now'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading ? (
              <p className="text-xs text-gray-500 p-4">Loading templates…</p>
            ) : (
              templates.map((t) => (
                <div
                  key={t.id}
                  className="bg-white border-2 border-black rounded-xl p-4 shadow-[4px_4px_0_#111] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-extrabold text-sm text-gray-900">{t.name}</h3>
                        <p className="text-xs font-mono text-gray-500">{t.key}</p>
                      </div>
                      <button
                        onClick={() => toggleTemplateEnabled(t)}
                        className={`text-xs font-bold px-2 py-0.5 rounded-full border border-black ${
                          t.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {t.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>

                    <p className="text-xs font-semibold text-gray-700 mb-1">
                      <span className="text-gray-400 font-normal">Subject: </span>
                      {t.subject}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 my-2">
                      <span className="text-xs font-bold px-2 py-0.5 bg-red-50 text-red-700 border border-red-300 rounded-md">
                        Trigger: {getTriggerLabel(t)}
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 bg-gray-100 text-gray-700 border border-gray-300 rounded">
                        {t.trigger_event}
                      </span>
                      {t.trigger_stage && (
                        <span className="text-xs font-bold px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-300 rounded">
                          Stage: {t.trigger_stage}
                        </span>
                      )}
                      {t.days_offset !== null && t.days_offset !== undefined && (
                        <span className="text-xs font-bold px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-300 rounded">
                          Offset: {t.days_offset}d
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t flex flex-wrap justify-end items-center gap-2">
                    <button
                      onClick={() => deleteTemplate(t)}
                      className="text-xs font-bold px-2.5 py-1.5 text-red-600 hover:bg-red-50 border border-transparent hover:border-red-300 rounded-lg"
                      title="Delete Template"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => openEditModal(t)}
                      className="text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 border-2 border-black rounded-lg hover:bg-gray-100"
                    >
                      Edit Template & Preview
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Scheduled Automations */}
      {activeTab === 'scheduled' && (
        <div className="space-y-4">
          <div className="bg-yellow-50 border-2 border-black rounded-xl p-3 shadow-[2px_2px_0_#111] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">⏰</span>
              <p className="text-xs font-semibold text-gray-800">
                Automations run automatically in the background via Supabase <strong>pg_cron</strong> every 2 minutes. You can also click <strong>"Run Now"</strong> on any item to trigger it immediately.
              </p>
            </div>
          </div>

          <div className="bg-white border-2 border-black rounded-xl shadow-[4px_4px_0_#111] overflow-hidden">
            {loading ? (
              <p className="text-xs text-gray-500 p-6 text-center">Loading automations…</p>
            ) : scheduledList.length === 0 ? (
              <div className="text-center py-12 p-4">
                <span className="text-3xl block mb-2">📬</span>
                <p className="font-extrabold text-sm text-gray-900">No scheduled emails yet</p>
                <p className="text-xs text-gray-500 mt-1 mb-4">
                  Schedule time-based broadcasts or automated reminders relative to stage deadlines.
                </p>
                <button
                  onClick={openNewScheduleModal}
                  className="text-xs font-bold px-4 py-2 bg-red-600 text-white border-2 border-black rounded-xl shadow-[2px_2px_0_#111] hover:bg-red-700"
                >
                  + Schedule Your First Email
                </button>
              </div>
            ) : (
              <>
                {/* Mobile Scheduled Automations View */}
                <div className="md:hidden divide-y divide-gray-200">
                  {scheduledList.map((item) => {
                    let scheduleDisplay = 'N/A';
                    if (item.trigger_type === 'specific_time' && item.scheduled_at) {
                      scheduleDisplay = formatIST(item.scheduled_at);
                    } else if (item.trigger_type === 'deadline_offset' && item.stage) {
                      const targetD = deadlines.find((d) => d.stage === item.stage);
                      const offsetLabel =
                        (item.offset_hours || 0) < 0
                          ? `${Math.abs(item.offset_hours || 0)}h Before`
                          : `${item.offset_hours || 0}h After`;
                      scheduleDisplay = `Stage ${item.stage} (${offsetLabel})`;
                      if (targetD && targetD.deadline_at) {
                        const trigD = new Date(
                          new Date(targetD.deadline_at).getTime() + (item.offset_hours || 0) * 3600 * 1000
                        );
                        scheduleDisplay += ` • ${formatIST(trigD.toISOString())}`;
                      }
                    }

                    let audienceDisplay = 'All Candidates';
                    if (item.target_audience === 'not_submitted') {
                      audienceDisplay = `Not Submitted (Stage ${item.stage || 1})`;
                    } else if (item.target_audience === 'submitted') {
                      audienceDisplay = `Submitted (Stage ${item.stage || 1})`;
                    } else if (item.target_audience === 'filtered') {
                      const parts = [];
                      if (item.target_filter?.category) parts.push(item.target_filter.category);
                      if (item.target_filter?.problem_statement) parts.push(getProblemStatementLabel(item.target_filter.problem_statement));
                      audienceDisplay = parts.length > 0 ? parts.join(' | ') : 'Filtered';
                    }

                    return (
                      <div key={item.id} className="p-4 space-y-2 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-extrabold text-sm text-gray-900 break-words">{item.title}</div>
                            <div className="text-xs text-gray-500 break-words mt-0.5">
                              {item.template_key ? (
                                <span className="text-blue-700 font-mono">Template: {item.template_key}</span>
                              ) : (
                                <span>Subject: {item.custom_subject}</span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-black uppercase px-2 py-0.5 rounded border border-black shrink-0 ${
                              item.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : item.status === 'processing'
                                ? 'bg-blue-100 text-blue-800 animate-pulse'
                                : item.status === 'cancelled'
                                ? 'bg-gray-100 text-gray-500'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="text-gray-700 font-semibold">{scheduleDisplay}</div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-block px-2 py-0.5 bg-gray-100 border border-black rounded text-[11px] font-bold text-gray-700">
                            {audienceDisplay}
                          </span>
                          {item.status === 'completed' && (
                            <span className="text-xs font-bold text-gray-600">
                              {item.sent_count} sent
                            </span>
                          )}
                        </div>

                        {item.executed_at && (
                          <div className="text-[11px] text-gray-400">
                            Ran: {formatIST(item.executed_at)}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {item.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleRunScheduleNow(item.id)}
                                disabled={runningScheduleId === item.id}
                                className="text-xs font-bold px-2.5 py-1 bg-yellow-300 text-black border border-black rounded hover:bg-yellow-400 disabled:opacity-50"
                              >
                                {runningScheduleId === item.id ? 'Running…' : '▶ Run Now'}
                              </button>
                              <button
                                onClick={() => handleCancelSchedule(item.id)}
                                className="text-xs font-bold px-2.5 py-1 bg-gray-100 text-gray-700 border border-black rounded hover:bg-gray-200"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleDeleteSchedule(item.id)}
                            className="text-xs font-bold px-2.5 py-1 text-red-600 border border-red-200 rounded hover:bg-red-50 ml-auto"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Scheduled Automations Table */}
                <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 border-b-2 border-black font-extrabold text-gray-700">
                    <tr>
                      <th className="p-3">Title & Content</th>
                      <th className="p-3">Trigger Schedule (IST)</th>
                      <th className="p-3">Target Audience</th>
                      <th className="p-3">Status & Sent</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {scheduledList.map((item) => {
                      let scheduleDisplay = 'N/A';
                      if (item.trigger_type === 'specific_time' && item.scheduled_at) {
                        scheduleDisplay = formatIST(item.scheduled_at);
                      } else if (item.trigger_type === 'deadline_offset' && item.stage) {
                        const targetD = deadlines.find((d) => d.stage === item.stage);
                        const offsetLabel =
                          (item.offset_hours || 0) < 0
                            ? `${Math.abs(item.offset_hours || 0)}h Before`
                            : `${item.offset_hours || 0}h After`;
                        scheduleDisplay = `Stage ${item.stage} (${offsetLabel})`;
                        if (targetD && targetD.deadline_at) {
                          const trigD = new Date(
                            new Date(targetD.deadline_at).getTime() + (item.offset_hours || 0) * 3600 * 1000
                          );
                          scheduleDisplay += ` • ${formatIST(trigD.toISOString())}`;
                        }
                      }

                      let audienceDisplay = 'All Candidates';
                      if (item.target_audience === 'not_submitted') {
                        audienceDisplay = `Not Submitted (Stage ${item.stage || 1})`;
                      } else if (item.target_audience === 'submitted') {
                        audienceDisplay = `Submitted (Stage ${item.stage || 1})`;
                      } else if (item.target_audience === 'filtered') {
                        const parts = [];
                        if (item.target_filter?.category) parts.push(item.target_filter.category);
                        if (item.target_filter?.problem_statement) parts.push(getProblemStatementLabel(item.target_filter.problem_statement));
                        audienceDisplay = parts.length > 0 ? parts.join(' | ') : 'Filtered';
                      }

                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="p-3">
                            <div className="font-extrabold text-gray-900">{item.title}</div>
                            <div className="text-xs text-gray-500 truncate max-w-xs">
                              {item.template_key ? (
                                <span className="text-blue-700 font-mono">Template: {item.template_key}</span>
                              ) : (
                                <span>Subject: {item.custom_subject}</span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 font-semibold text-gray-800">
                            {scheduleDisplay}
                          </td>
                          <td className="p-3">
                            <span className="inline-block px-2 py-0.5 bg-gray-100 border border-black rounded text-xs font-bold text-gray-700">
                              {audienceDisplay}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs font-black uppercase px-2 py-0.5 rounded border border-black ${
                                  item.status === 'completed'
                                    ? 'bg-green-100 text-green-800'
                                    : item.status === 'processing'
                                    ? 'bg-blue-100 text-blue-800 animate-pulse'
                                    : item.status === 'cancelled'
                                    ? 'bg-gray-100 text-gray-500'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}
                              >
                                {item.status}
                              </span>
                              {item.status === 'completed' && (
                                <span className="text-xs font-bold text-gray-600">
                                  {item.sent_count} sent
                                </span>
                              )}
                            </div>
                            {item.executed_at && (
                              <div className="text-xs text-gray-400 mt-0.5">
                                Ran: {formatIST(item.executed_at)}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {item.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleRunScheduleNow(item.id)}
                                    disabled={runningScheduleId === item.id}
                                    className="text-xs font-bold px-2 py-1 bg-yellow-300 text-black border border-black rounded hover:bg-yellow-400 disabled:opacity-50"
                                    title="Dispatch immediately right now"
                                  >
                                    {runningScheduleId === item.id ? 'Running…' : '▶ Run Now'}
                                  </button>
                                  <button
                                    onClick={() => handleCancelSchedule(item.id)}
                                    className="text-xs font-bold px-2 py-1 bg-gray-100 text-gray-700 border border-black rounded hover:bg-gray-200"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => handleDeleteSchedule(item.id)}
                                className="text-xs font-bold px-2 py-1 text-red-600 hover:text-red-800"
                                title="Delete record"
                              >
                                ✕
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Tab: Email Logs */}
      {activeTab === 'logs' && (
        <div className="bg-white border-2 border-black rounded-xl p-3 sm:p-4 shadow-[4px_4px_0_#111]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-extrabold text-sm text-gray-900">Email Delivery Log</h2>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-gray-600">Status:</label>
              <select
                value={filterLogStatus}
                onChange={(e) => setFilterLogStatus(e.target.value)}
                className="text-xs font-semibold px-2 py-1 border-2 border-black rounded-lg bg-white"
              >
                <option value="all">All</option>
                <option value="sent">Sent</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          {/* Mobile Logs View */}
          <div className="md:hidden divide-y divide-gray-200">
            {logs.length === 0 ? (
              <p className="text-center py-6 text-gray-400 text-xs">No emails logged yet.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="py-3 space-y-1.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-gray-800 break-all font-semibold">{log.to_email}</span>
                    <span
                      className={`text-[11px] font-black uppercase px-2 py-0.5 rounded border border-black shrink-0 ${
                        log.status === 'sent'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <div className="font-bold text-gray-900">{log.subject}</div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-gray-500">
                    <span className="font-mono text-[11px] text-gray-400">
                      {log.template_key}{log.stage ? ` · Stage ${log.stage}` : ''}
                    </span>
                    <span className="text-[11px]">{formatIST(log.created_at)}</span>
                  </div>
                  {log.error && (
                    <p className="text-xs text-red-600 break-words">{log.error}</p>
                  )}
                  {log.status === 'failed' && (
                    <div className="pt-1">
                      <button
                        onClick={() => handleResend(log)}
                        disabled={resendingId === log.id}
                        className="text-xs font-bold px-2.5 py-1 bg-red-600 text-white border border-black rounded hover:bg-red-700 disabled:opacity-50"
                      >
                        {resendingId === log.id ? 'Sending…' : 'Resend'}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b-2 border-black font-extrabold text-gray-700">
                <tr>
                  <th className="p-2">To</th>
                  <th className="p-2">Template / Subject</th>
                  <th className="p-2">Stage</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Time (IST)</th>
                  <th className="p-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-gray-400 text-xs">
                      No emails logged yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="p-2 font-mono text-xs text-gray-800">{log.to_email}</td>
                      <td className="p-2">
                        <div className="font-bold text-gray-900">{log.subject}</div>
                        <div className="text-xs font-mono text-gray-400">{log.template_key}</div>
                      </td>
                      <td className="p-2 font-bold text-gray-600">
                        {log.stage ? `Stage ${log.stage}` : '—'}
                      </td>
                      <td className="p-2">
                        <span
                          className={`text-xs font-black uppercase px-2 py-0.5 rounded border border-black ${
                            log.status === 'sent'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {log.status}
                        </span>
                        {log.error && (
                          <p className="text-xs text-red-600 mt-0.5 max-w-xs truncate" title={log.error}>
                            {log.error}
                          </p>
                        )}
                      </td>
                      <td className="p-2 text-gray-500 text-xs">{formatIST(log.created_at)}</td>
                      <td className="p-2 text-right">
                        {log.status === 'failed' && (
                          <button
                            onClick={() => handleResend(log)}
                            disabled={resendingId === log.id}
                            className="text-xs font-bold px-2 py-1 bg-red-600 text-white border border-black rounded hover:bg-red-700 disabled:opacity-50"
                          >
                            {resendingId === log.id ? 'Sending…' : 'Resend'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-[8px_8px_0_#111] my-4 sm:my-8">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black mb-4 gap-2">
              <h2 className="text-base sm:text-lg font-black text-gray-900">⏰ Schedule Automated Email</h2>
              <button
                onClick={() => setIsScheduleModalOpen(false)}
                className="text-gray-400 hover:text-black font-extrabold text-lg shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Automation Title / Internal Name *
                </label>
                <input
                  type="text"
                  required
                  value={schTitle}
                  onChange={(e) => setSchTitle(e.target.value)}
                  placeholder="e.g. Stage 1 Deadline 24h Alert or Hackathon Mid-Point Announcement"
                  className="w-full text-xs font-semibold px-3 py-2 border-2 border-black rounded-xl bg-white"
                />
              </div>

              {/* Trigger Type Selection */}
              <div className="bg-gray-50 p-3 rounded-xl border border-black space-y-2">
                <label className="block text-xs font-bold uppercase text-gray-700">
                  When should this email be sent?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSchTriggerType('specific_time')}
                    className={`py-2 px-3 rounded-lg border-2 text-xs font-bold text-center ${
                      schTriggerType === 'specific_time'
                        ? 'bg-red-600 text-white border-black shadow-[2px_2px_0_#111]'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    📅 Specific Date & Time (IST)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchTriggerType('deadline_offset')}
                    className={`py-2 px-3 rounded-lg border-2 text-xs font-bold text-center ${
                      schTriggerType === 'deadline_offset'
                        ? 'bg-red-600 text-white border-black shadow-[2px_2px_0_#111]'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    ⏳ Relative to Stage Deadline
                  </button>
                </div>

                {schTriggerType === 'specific_time' ? (
                  <div className="pt-2">
                    <label className="block text-xs font-bold text-gray-600 mb-1">
                      Pick Date and Time (IST):
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={schDateTime}
                      onChange={(e) => setSchDateTime(e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2 border border-black rounded-lg bg-white"
                    />
                  </div>
                ) : (
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Stage:</label>
                      <select
                        value={schStage}
                        onChange={(e) => setSchStage(Number(e.target.value))}
                        className="w-full text-xs font-semibold px-2 py-2 border border-black rounded-lg bg-white"
                      >
                        <option value={1}>Stage 1: Script & Concept</option>
                        <option value={2}>Stage 2: Video Draft</option>
                        <option value={3}>Stage 3: Final Video</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Timing Offset:</label>
                      <select
                        value={schOffsetHours}
                        onChange={(e) => setSchOffsetHours(Number(e.target.value))}
                        className="w-full text-xs font-semibold px-2 py-2 border border-black rounded-lg bg-white"
                      >
                        <option value={-48}>48 hours before deadline</option>
                        <option value={-24}>24 hours before deadline (Recommended)</option>
                        <option value={-12}>12 hours before deadline</option>
                        <option value={-6}>6 hours before deadline</option>
                        <option value={6}>6 hours after deadline (Missed Notice)</option>
                        <option value={12}>12 hours after deadline (Missed Notice)</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Target Audience */}
              <div className="bg-gray-50 p-3 rounded-xl border border-black space-y-2">
                <label className="block text-xs font-bold uppercase text-gray-700">Target Audience</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setSchAudience('all')}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-bold text-center ${
                      schAudience === 'all'
                        ? 'bg-red-600 text-white border-black'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    All Candidates
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchAudience('not_submitted')}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-bold text-center ${
                      schAudience === 'not_submitted'
                        ? 'bg-red-600 text-white border-black'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    Pending Submissions
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchAudience('submitted')}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-bold text-center ${
                      schAudience === 'submitted'
                        ? 'bg-red-600 text-white border-black'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    Already Submitted
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchAudience('filtered')}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-bold text-center ${
                      schAudience === 'filtered'
                        ? 'bg-red-600 text-white border-black'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    Category / PS Filter
                  </button>
                </div>

                {schAudience === 'filtered' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-0.5">Category</label>
                      <select
                        value={schCategory}
                        onChange={(e) => setSchCategory(e.target.value)}
                        className="w-full text-xs font-semibold px-2 py-1.5 border border-black rounded-lg bg-white"
                      >
                        <option value="">All Categories</option>
                        <option value="Student">Student</option>
                        <option value="Content Creator">Content Creator</option>
                        <option value="AI Enthusiast">AI Enthusiast</option>
                        <option value="Working Professional">Working Professional</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-0.5">Problem Statement</label>
                      <select
                        value={schProblemStatement}
                        onChange={(e) => setSchProblemStatement(e.target.value)}
                        className="w-full text-xs font-semibold px-2 py-1.5 border border-black rounded-lg bg-white"
                      >
                        <option value="">All Problem Statements</option>
                        {PROBLEM_STATEMENTS.map((ps) => (
                          <option key={ps.id} value={ps.id}>
                            {ps.id}: {ps.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Content Mode Selection */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="block text-xs font-bold uppercase text-gray-700">Email Content</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSchContentMode('template')}
                      className={`text-xs font-bold px-2.5 py-1 rounded border ${
                        schContentMode === 'template' ? 'bg-red-600 text-white border-black' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      Choose Saved Template
                    </button>
                    <button
                      type="button"
                      onClick={() => setSchContentMode('custom')}
                      className={`text-xs font-bold px-2.5 py-1 rounded border ${
                        schContentMode === 'custom' ? 'bg-red-600 text-white border-black' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      Write Custom Email
                    </button>
                  </div>
                </div>

                {schContentMode === 'template' ? (
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Select Email Template:</label>
                    <select
                      value={schTemplateKey}
                      onChange={(e) => setSchTemplateKey(e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2 border-2 border-black rounded-xl bg-white"
                    >
                      {templates.map((t) => (
                        <option key={t.key} value={t.key}>
                          {t.name} ({t.key})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Subject:</label>
                      <input
                        type="text"
                        required={schContentMode === 'custom'}
                        value={schCustomSubject}
                        onChange={(e) => setSchCustomSubject(e.target.value)}
                        className="w-full text-xs font-semibold px-3 py-2 border border-black rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-1">
                        <label className="text-xs font-bold text-gray-600">HTML Body:</label>
                        <div className="flex flex-wrap gap-1">
                          {VARIABLES.slice(0, 4).map((v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => setSchCustomBody((prev) => prev + ' ' + v)}
                              className="text-xs font-mono px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200"
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        rows={5}
                        required={schContentMode === 'custom'}
                        value={schCustomBody}
                        onChange={(e) => setSchCustomBody(e.target.value)}
                        className="w-full text-xs font-mono p-2 border border-black rounded-lg bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 border-2 border-black rounded-xl text-xs font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSchedule}
                  className="px-5 py-2 bg-red-600 text-white border-2 border-black rounded-xl text-xs font-bold shadow-[2px_2px_0_#111] hover:bg-red-700 disabled:opacity-50"
                >
                  {savingSchedule ? 'Scheduling…' : 'Confirm & Schedule Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-[8px_8px_0_#111] my-4 sm:my-8">
            <div className="flex items-start sm:items-center justify-between gap-2 pb-3 border-b-2 border-black mb-4">
              <h2 className="text-base sm:text-lg font-black text-gray-900 break-words min-w-0">
                {isNewTemplate ? 'Create Email Template' : `Edit Template: ${editingTemplate.name}`}
              </h2>
              <button
                onClick={() => setEditingTemplate(null)}
                className="text-gray-400 hover:text-black font-extrabold text-lg shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                  Template Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 border border-black rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                  Template Key (Unique ID)
                </label>
                <input
                  type="text"
                  disabled={!isNewTemplate}
                  value={editKey}
                  onChange={(e) => setEditKey(e.target.value)}
                  className="w-full text-xs font-mono font-semibold px-3 py-2 border border-black rounded-lg bg-white disabled:bg-gray-100"
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                Subject Line
              </label>
              <input
                type="text"
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-black rounded-lg bg-white"
              />
            </div>

            {/* Variable pills */}
            <div className="mb-2">
              <span className="text-xs font-bold uppercase text-gray-400 block mb-1">
                Click variable to insert:
              </span>
              <div className="flex flex-wrap gap-1">
                {VARIABLES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => insertVariable(v)}
                    className="text-xs font-mono font-semibold px-2 py-0.5 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200"
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="mb-4">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                HTML Body Content
              </label>
              <textarea
                rows={7}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="w-full text-xs font-mono p-3 border border-black rounded-lg bg-white"
              />
            </div>

            {/* Live Preview */}
            <div className="mb-4 p-3 bg-gray-50 border border-black rounded-xl">
              <span className="text-xs font-bold uppercase text-gray-400 block mb-2">
                Live Preview (Rendered sample)
              </span>
              <div
                className="text-xs bg-white p-3 border rounded border-gray-200 max-h-40 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: getPreviewRender() }}
              />
            </div>

            {/* Trigger Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 bg-gray-50 p-3 rounded-xl border border-black">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                  Trigger Event
                </label>
                <select
                  value={editTrigger}
                  onChange={(e) => setEditTrigger(e.target.value as any)}
                  className="w-full text-xs font-semibold px-2 py-1.5 border border-black rounded-lg bg-white"
                >
                  <option value="on_register">on_register (Successful registration)</option>
                  <option value="on_submission">on_submission (Stage submission received)</option>
                  <option value="daily_guidance">daily_guidance (Daily creative guidance)</option>
                  <option value="before_deadline">before_deadline (Pending stage / 24h reminder)</option>
                  <option value="after_deadline">after_deadline (Deadline missed notice)</option>
                  <option value="on_completion">on_completion (All 3 stages completed)</option>
                  <option value="results_announcement">results_announcement (Results published)</option>
                  <option value="certificate_issued">certificate_issued (Certificate issued)</option>
                  <option value="winner_announcement">winner_announcement (Winners selected)</option>
                  <option value="internship_shortlisted">internship_shortlisted (Participant shortlisted)</option>
                  <option value="manual">manual (Manual / Broadcast only)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                  Trigger Action / Description
                </label>
                <input
                  type="text"
                  value={editTriggerDescription}
                  onChange={(e) => setEditTriggerDescription(e.target.value)}
                  placeholder="e.g. Concept & screenplay submitted"
                  className="w-full text-xs font-semibold px-3 py-1.5 border border-black rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 bg-gray-50 p-3 rounded-xl border border-black">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                  Trigger Stage
                </label>
                <select
                  value={editStage || ''}
                  onChange={(e) => setEditStage(e.target.value ? Number(e.target.value) : null)}
                  className="w-full text-xs font-semibold px-2 py-1.5 border border-black rounded-lg bg-white"
                >
                  <option value="">None / Any</option>
                  <option value="1">Stage 1</option>
                  <option value="2">Stage 2</option>
                  <option value="3">Stage 3</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                  Days Offset
                </label>
                <input
                  type="number"
                  value={editDaysOffset === null ? '' : editDaysOffset}
                  onChange={(e) =>
                    setEditDaysOffset(e.target.value === '' ? null : Number(e.target.value))
                  }
                  placeholder="e.g. 0 for 24h, 1 for missed"
                  className="w-full text-xs font-semibold px-2 py-1.5 border border-black rounded-lg bg-white"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-3 border-t">
              <button
                type="button"
                onClick={sendTestToMyself}
                disabled={testEmailSending}
                className="text-xs font-bold px-3 py-2 bg-yellow-300 text-black border-2 border-black rounded-xl shadow-[2px_2px_0_#111] hover:bg-yellow-400 disabled:opacity-50 text-center"
              >
                {testEmailSending ? 'Sending…' : '✉ Send test to myself'}
              </button>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="flex-1 sm:flex-initial px-4 py-2 border-2 border-black rounded-xl text-xs font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveTemplate}
                  disabled={savingTemplate}
                  className="flex-1 sm:flex-initial px-5 py-2 bg-red-600 text-white border-2 border-black rounded-xl text-xs font-bold shadow-[2px_2px_0_#111] hover:bg-red-700 disabled:opacity-50"
                >
                  {savingTemplate ? 'Saving…' : 'Save Template'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
