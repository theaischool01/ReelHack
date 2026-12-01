import React, { useEffect, useState } from 'react';
import { supabase, formatIST } from '../supabase';
import { Participant, Submission, EmailLog, EmailTemplate } from '../types';
import { PROBLEM_STATEMENTS, getProblemStatementLabel } from '../constants';

export const ParticipantsView: React.FC<{
  initialFilter?: string;
  onSelectParticipantId?: string | null;
}> = ({ initialFilter, onSelectParticipantId }) => {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [submissionsMap, setSubmissionsMap] = useState<Record<string, Record<number, boolean>>>({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPS, setFilterPS] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterNoSubmission, setFilterNoSubmission] = useState<boolean>(initialFilter === 'no_submission');

  // Drawer state
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [participantSubmissions, setParticipantSubmissions] = useState<Submission[]>([]);
  const [participantEmails, setParticipantEmails] = useState<EmailLog[]>([]);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [editStatus, setEditStatus] = useState<Participant['status']>('registered');
  const [editNotes, setEditNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Send Email Modal state (Single or Bulk)
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState('');
  const [emailPreviewSubject, setEmailPreviewSubject] = useState('');
  const [emailPreviewHtml, setEmailPreviewHtml] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailNotice, setEmailNotice] = useState<string | null>(null);

  const PAGE_SIZE = 50;

  const fetchParticipants = async (resetPage = false) => {
    setLoading(true);
    const currentPage = resetPage ? 0 : page;
    try {
      let query = supabase
        .from('participants')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE - 1);

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }
      if (filterPS !== 'all') {
        query = query.eq('problem_statement', filterPS);
      }
      if (filterCategory !== 'all') {
        query = query.eq('category', filterCategory);
      }
      if (search.trim()) {
        const term = `%${search.trim()}%`;
        query = query.or(`name.ilike.${term},email.ilike.${term},registration_id.ilike.${term}`);
      }

      const { data, count, error } = await query;
      if (error) throw error;

      const newRows = data || [];
      const updated = resetPage ? newRows : [...participants, ...newRows];
      setParticipants(updated);
      setHasMore(count ? updated.length < count : false);
      if (resetPage) setPage(0);

      // Fetch submission stage indicators for these participants
      const ids = updated.map((p) => p.id);
      if (ids.length > 0) {
        const { data: subData } = await supabase
          .from('submissions')
          .select('participant_id, stage')
          .in('participant_id', ids);

        const map: Record<string, Record<number, boolean>> = {};
        subData?.forEach((s) => {
          if (!map[s.participant_id]) map[s.participant_id] = {};
          map[s.participant_id][s.stage] = true;
        });
        setSubmissionsMap(map);
      }
    } catch (err: any) {
      console.error('Error fetching participants:', err);
      alert('Participants fetch error: ' + (err.message || JSON.stringify(err)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants(true);
  }, [filterStatus, filterPS, filterCategory, search]);

  useEffect(() => {
    if (onSelectParticipantId) {
      // Find and open drawer
      openDrawerById(onSelectParticipantId);
    }
  }, [onSelectParticipantId]);

  const openDrawerById = async (id: string) => {
    setDrawerLoading(true);
    try {
      const { data: p } = await supabase.from('participants').select('*').eq('id', id).single();
      if (p) {
        openDrawer(p);
      }
    } finally {
      setDrawerLoading(false);
    }
  };

  const openDrawer = async (p: Participant) => {
    setSelectedParticipant(p);
    setEditStatus(p.status);
    setEditNotes(p.admin_notes || '');
    setDrawerLoading(true);

    try {
      // Load their submissions
      const { data: subs } = await supabase
        .from('submissions')
        .select('*')
        .eq('participant_id', p.id)
        .order('stage', { ascending: true });

      setParticipantSubmissions(subs || []);

      // Load their email history
      const { data: emails } = await supabase
        .from('email_log')
        .select('*')
        .eq('participant_id', p.id)
        .order('created_at', { ascending: false });

      setParticipantEmails(emails || []);
    } catch (err) {
      console.error('Error loading participant details:', err);
    } finally {
      setDrawerLoading(false);
    }
  };

  const saveParticipantNotes = async () => {
    if (!selectedParticipant) return;
    setSavingNotes(true);
    try {
      const { error } = await supabase
        .from('participants')
        .update({
          status: editStatus,
          admin_notes: editNotes,
        })
        .eq('id', selectedParticipant.id);

      if (error) throw error;

      // Update in state list
      setParticipants((prev) =>
        prev.map((item) =>
          item.id === selectedParticipant.id
            ? { ...item, status: editStatus, admin_notes: editNotes }
            : item
        )
      );
      setSelectedParticipant({ ...selectedParticipant, status: editStatus, admin_notes: editNotes });
      alert('Updated participant details successfully.');
    } catch (err: any) {
      alert('Error updating: ' + err.message);
    } finally {
      setSavingNotes(false);
    }
  };

  // Signed URL generator for storage files
  const downloadStorageFile = async (storagePath: string, filename: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('submissions')
        .createSignedUrl(storagePath, 300); // 5 min expiry

      if (error || !data?.signedUrl) throw error || new Error('Failed to generate download link');

      const a = document.createElement('a');
      a.href = data.signedUrl;
      a.download = filename;
      targetBlank(a.href);
    } catch (err: any) {
      alert('Download error: ' + err.message);
    }
  };

  const targetBlank = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // CSV Export
  const exportCSV = () => {
    const headers = [
      'Registration ID',
      'Name',
      'Email',
      'Phone',
      'Category',
      'Organisation',
      'Type',
      'Team Name',
      'Problem Statement',
      'Status',
      'S1 Submitted',
      'S2 Submitted',
      'S3 Submitted',
      'Registered Date',
      'Admin Notes',
    ];

    const rows = filteredParticipants.map((p) => [
      `"${p.registration_id}"`,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.email}"`,
      `"${p.phone}"`,
      `"${p.category}"`,
      `"${p.organisation || ''}"`,
      `"${p.participation_type}"`,
      `"${p.team_name || ''}"`,
      `"${p.problem_statement}"`,
      `"${p.status}"`,
      submissionsMap[p.id]?.[1] ? 'Yes' : 'No',
      submissionsMap[p.id]?.[2] ? 'Yes' : 'No',
      submissionsMap[p.id]?.[3] ? 'Yes' : 'No',
      `"${formatIST(p.created_at)}"`,
      `"${(p.admin_notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `tas_participants_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Selection for bulk action
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredParticipants.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredParticipants.map((p) => p.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  // Open Email Modal
  const openEmailModal = async (isBulk: boolean) => {
    setBulkMode(isBulk);
    setEmailNotice(null);
    setEmailModalOpen(true);

    // Fetch templates
    const { data: tmpls } = await supabase.from('email_templates').select('*').order('name');
    if (tmpls) {
      setTemplates(tmpls);
      if (tmpls.length > 0) {
        setSelectedTemplateKey(tmpls[0].key);
        renderEmailPreview(tmpls[0], isBulk ? null : selectedParticipant);
      }
    }
  };

  const renderEmailPreview = (tmpl: EmailTemplate, p: Participant | null) => {
    const dummy = p || {
      name: 'Priya Sharma',
      registration_id: 'RH-2026-9481',
      problem_statement: '01 Restaurant',
      participation_type: 'Individual',
      team_name: 'Team Solvers',
    };

    let sub = tmpl.subject
      .replace(/{{name}}/g, dummy.name)
      .replace(/{{registration_id}}/g, dummy.registration_id)
      .replace(/{{problem_statement}}/g, dummy.problem_statement);

    let body = tmpl.body_html
      .replace(/{{name}}/g, dummy.name)
      .replace(/{{registration_id}}/g, dummy.registration_id)
      .replace(/{{problem_statement}}/g, dummy.problem_statement)
      .replace(/{{participation_type}}/g, (dummy as any).participation_type || 'Individual')
      .replace(/{{deadline}}/g, '30 Nov 2026, 11:59 PM IST')
      .replace(/{{submission_ref}}/g, 'SUB-S1-ABC456')
      .replace(/{{team_name}}/g, dummy.team_name || '');

    setEmailPreviewSubject(sub);
    setEmailPreviewHtml(body);
  };

  const handleTemplateChange = (key: string) => {
    setSelectedTemplateKey(key);
    const tmpl = templates.find((t) => t.key === key);
    if (tmpl) {
      renderEmailPreview(tmpl, bulkMode ? null : selectedParticipant);
    }
  };

  const sendEmailAction = async () => {
    setSendingEmail(true);
    setEmailNotice(null);

    const tmpl = templates.find((t) => t.key === selectedTemplateKey);
    const targets = bulkMode
      ? participants.filter((p) => selectedIds.has(p.id))
      : selectedParticipant
      ? [selectedParticipant]
      : [];

    if (targets.length === 0) {
      alert('No recipients selected');
      setSendingEmail(false);
      return;
    }

    try {
      let sentCount = 0;
      for (const target of targets) {
        const { error } = await supabase.functions.invoke('send-email', {
          body: {
            participant_id: target.id,
            template_key: selectedTemplateKey,
            stage: tmpl?.trigger_stage || null,
            manual: true,
          },
        });
        if (!error) sentCount++;
      }

      setEmailNotice(`Sent email to ${sentCount} recipient(s).`);
      setTimeout(() => {
        setEmailModalOpen(false);
        if (selectedParticipant) openDrawer(selectedParticipant);
      }, 1500);
    } catch (err: any) {
      setEmailNotice('Error sending email: ' + err.message);
    } finally {
      setSendingEmail(false);
    }
  };

  // Apply "no submission yet" in-memory filter if checked
  const filteredParticipants = participants.filter((p) => {
    if (filterNoSubmission) {
      const hasAnySub = submissionsMap[p.id] && Object.keys(submissionsMap[p.id]).length > 0;
      if (hasAnySub) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-gray-900 tracking-tight">Participants</h1>
          <p className="text-xs sm:text-sm text-gray-500">Manage registered creators, verify submissions & email history</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {selectedIds.size > 0 && (
            <button
              onClick={() => openEmailModal(true)}
              className="text-xs font-bold px-3 py-2 bg-red-600 text-white border-2 border-black rounded-xl shadow-[2px_2px_0_#111] hover:bg-red-700"
            >
              Send Email to Selected ({selectedIds.size})
            </button>
          )}
          <button
            onClick={exportCSV}
            className="text-xs font-bold px-3 py-2 bg-white text-gray-800 border-2 border-black rounded-xl shadow-[2px_2px_0_#111] hover:bg-gray-50"
          >
            📥 Export CSV
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border-2 border-black shadow-[3px_3px_0_#111] flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or TAS-ID…"
          className="w-full sm:flex-1 sm:min-w-[200px] text-xs px-3 py-2 border-2 border-black rounded-xl focus:outline-none focus:ring-1 focus:ring-red-600"
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full sm:w-auto text-xs font-medium px-3 py-2 border-2 border-black rounded-xl bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="registered">Registered</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="dropped">Dropped</option>
        </select>

        <select
          value={filterPS}
          onChange={(e) => setFilterPS(e.target.value)}
          className="w-full sm:w-auto text-xs font-medium px-3 py-2 border-2 border-black rounded-xl bg-white"
        >
          <option value="all">All Problem Statements</option>
          {PROBLEM_STATEMENTS.map((ps) => (
            <option key={ps.id} value={ps.id}>
              {ps.id}: {ps.name}
            </option>
          ))}
        </select>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="w-full sm:w-auto text-xs font-medium px-3 py-2 border-2 border-black rounded-xl bg-white"
        >
          <option value="all">All Categories</option>
          <option value="Student">Student</option>
          <option value="Content Creator">Content Creator</option>
          <option value="AI Enthusiast">AI Enthusiast</option>
          <option value="Working Professional">Working Professional</option>
          <option value="Other">Other</option>
        </select>

        <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer sm:ml-auto py-1">
          <input
            type="checkbox"
            checked={filterNoSubmission}
            onChange={(e) => setFilterNoSubmission(e.target.checked)}
            className="w-4 h-4 accent-red-600 rounded"
          />
          No submission yet
        </label>
      </div>

      {/* Participants Table / Mobile Cards */}
      <div className="bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0_#111] overflow-hidden">
        {/* Mobile Card View */}
        <div className="md:hidden">
          <div className="px-4 py-2.5 bg-gray-100 border-b-2 border-black flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={
                  filteredParticipants.length > 0 &&
                  selectedIds.size === filteredParticipants.length
                }
                onChange={toggleSelectAll}
                className="w-4 h-4 accent-red-600 rounded"
              />
              Select All ({filteredParticipants.length})
            </label>
            <span className="text-[11px] font-mono text-gray-500">Tap card for details</span>
          </div>

          {loading && participants.length === 0 ? (
            <p className="p-6 text-center text-sm text-gray-500 font-medium">Loading participants…</p>
          ) : filteredParticipants.length === 0 ? (
            <p className="p-6 text-center text-sm text-gray-500 font-medium">No participants matching this filter.</p>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredParticipants.map((p) => {
                const s1 = submissionsMap[p.id]?.[1];
                const s2 = submissionsMap[p.id]?.[2];
                const s3 = submissionsMap[p.id]?.[3];

                return (
                  <div
                    key={p.id}
                    onClick={() => openDrawer(p)}
                    className="p-4 space-y-2.5 hover:bg-red-50/40 active:bg-red-50/60 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="pt-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedIds.has(p.id)}
                            onChange={() => toggleSelectOne(p.id)}
                            className="w-4 h-4 accent-red-600 rounded"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono font-bold text-xs text-red-600 block">
                            {p.registration_id}
                          </span>
                          <span className="font-bold text-sm text-gray-900 block break-words">{p.name}</span>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider shrink-0 ${
                          p.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : p.status === 'active'
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : p.status === 'dropped'
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : 'bg-gray-100 text-gray-800 border border-gray-300'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <div className="text-xs text-gray-600 space-y-0.5 pl-6">
                      <p className="break-all text-gray-900">{p.email}</p>
                      <p className="font-mono text-gray-500">{p.phone}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pl-6 text-xs">
                      <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-800 font-medium">
                        {p.category}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {getProblemStatementLabel(p.problem_statement)}
                      </span>
                      {p.participation_type === 'Team' ? (
                        <span className="font-medium text-purple-700">
                          · Team: {p.team_name || 'Unnamed'}
                        </span>
                      ) : (
                        <span className="text-gray-500">· Individual</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pl-6 pt-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500 font-bold">Stages:</span>
                        <span className={`inline-flex items-center justify-center px-1.5 h-5 rounded-full text-[11px] font-bold ${s1 ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                          S1 {s1 ? '✓' : '·'}
                        </span>
                        <span className={`inline-flex items-center justify-center px-1.5 h-5 rounded-full text-[11px] font-bold ${s2 ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                          S2 {s2 ? '✓' : '·'}
                        </span>
                        <span className={`inline-flex items-center justify-center px-1.5 h-5 rounded-full text-[11px] font-bold ${s3 ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                          S3 {s3 ? '✓' : '·'}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-gray-400">
                        {formatIST(p.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b-2 border-black font-extrabold uppercase tracking-wider text-gray-700">
                <th className="p-3 w-8">
                  <input
                    type="checkbox"
                    checked={
                      filteredParticipants.length > 0 &&
                      selectedIds.size === filteredParticipants.length
                    }
                    onChange={toggleSelectAll}
                    className="w-4 h-4 accent-red-600 rounded"
                  />
                </th>
                <th className="p-3">ID / Name</th>
                <th className="p-3">Email & Phone</th>
                <th className="p-3">Category</th>
                <th className="p-3">Challenge</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-center">S1</th>
                <th className="p-3 text-center">S2</th>
                <th className="p-3 text-center">S3</th>
                <th className="p-3">Status</th>
                <th className="p-3">Registered (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading && participants.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-gray-500 font-medium">
                    Loading participants…
                  </td>
                </tr>
              ) : filteredParticipants.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-gray-500 font-medium">
                    No participants matching this filter.
                  </td>
                </tr>
              ) : (
                filteredParticipants.map((p) => {
                  const s1 = submissionsMap[p.id]?.[1];
                  const s2 = submissionsMap[p.id]?.[2];
                  const s3 = submissionsMap[p.id]?.[3];

                  return (
                    <tr
                      key={p.id}
                      onClick={() => openDrawer(p)}
                      className="hover:bg-red-50/40 cursor-pointer transition-colors"
                    >
                      <td className="p-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(p.id)}
                          onChange={() => toggleSelectOne(p.id)}
                          className="w-4 h-4 accent-red-600 rounded"
                        />
                      </td>
                      <td className="p-3">
                        <span className="font-mono font-bold text-red-600 block">
                          {p.registration_id}
                        </span>
                        <span className="font-bold text-gray-900">{p.name}</span>
                      </td>
                      <td className="p-3">
                        <span className="text-gray-900 block">{p.email}</span>
                        <span className="text-gray-500 font-mono text-xs">{p.phone}</span>
                      </td>
                      <td className="p-3">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-gray-100 text-gray-800 font-medium">
                          {p.category}
                        </span>
                        {p.organisation && (
                          <span className="block text-gray-400 text-xs truncate max-w-[120px]">
                            {p.organisation}
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-semibold text-gray-900">
                        {getProblemStatementLabel(p.problem_statement)}
                      </td>
                      <td className="p-3">
                        {p.participation_type === 'Team' ? (
                          <span className="font-medium text-purple-700">
                            Team: {p.team_name || 'Unnamed'}
                          </span>
                        ) : (
                          <span className="text-gray-500">Individual</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-block w-5 h-5 rounded-full text-center leading-5 font-bold ${
                            s1 ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'
                          }`}
                        >
                          {s1 ? '✓' : '·'}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-block w-5 h-5 rounded-full text-center leading-5 font-bold ${
                            s2 ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'
                          }`}
                        >
                          {s2 ? '✓' : '·'}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-block w-5 h-5 rounded-full text-center leading-5 font-bold ${
                            s3 ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'
                          }`}
                        >
                          {s3 ? '✓' : '·'}
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider tracking-wider ${
                            p.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : p.status === 'active'
                              ? 'bg-blue-100 text-blue-800 border border-blue-300'
                              : p.status === 'dropped'
                              ? 'bg-red-100 text-red-800 border border-red-300'
                              : 'bg-gray-100 text-gray-800 border border-gray-300'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-xs text-gray-500">
                        {formatIST(p.created_at)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Load more */}
        {hasMore && (
          <div className="p-4 border-t-2 border-black bg-gray-50 text-center">
            <button
              onClick={() => {
                setPage((prev) => prev + 1);
                fetchParticipants(false);
              }}
              disabled={loading}
              className="text-xs font-bold px-4 py-2 bg-white border-2 border-black rounded-xl shadow-[2px_2px_0_#111] hover:bg-gray-100"
            >
              {loading ? 'Loading…' : 'Load More (Next 50)'}
            </button>
          </div>
        )}
      </div>

      {/* Side Drawer: Participant Details */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 flex justify-end">
          <div className="w-full max-w-xl bg-white h-full border-l-2 border-black shadow-2xl flex flex-col overflow-y-auto">
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b-2 border-black bg-gray-50 flex items-center justify-between gap-2 sticky top-0 z-10">
              <div className="min-w-0">
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-red-600 text-white rounded inline-block">
                  {selectedParticipant.registration_id}
                </span>
                <h2 className="text-lg sm:text-xl font-black text-gray-900 mt-1 truncate">{selectedParticipant.name}</h2>
              </div>
              <button
                onClick={() => setSelectedParticipant(null)}
                className="w-8 h-8 rounded-full border-2 border-black font-bold flex items-center justify-center hover:bg-red-100 shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-6 flex-1">
              {/* Quick Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-gray-200 bg-gray-50 min-w-0">
                  <span className="text-gray-400 font-mono uppercase text-xs block">Email</span>
                  <span className="font-semibold break-all">{selectedParticipant.email}</span>
                </div>
                <div className="p-3 rounded-xl border border-gray-200 bg-gray-50">
                  <span className="text-gray-400 font-mono uppercase text-xs block">Phone</span>
                  <span className="font-semibold">{selectedParticipant.phone}</span>
                </div>
                <div className="p-3 rounded-xl border border-gray-200 bg-gray-50">
                  <span className="text-gray-400 font-mono uppercase text-xs block">Category</span>
                  <span className="font-semibold">{selectedParticipant.category}</span>
                </div>
                <div className="p-3 rounded-xl border border-gray-200 bg-gray-50">
                  <span className="text-gray-400 font-mono uppercase text-xs block">Challenge</span>
                  <span className="font-semibold">{getProblemStatementLabel(selectedParticipant.problem_statement)}</span>
                </div>
                <div className="p-3 rounded-xl border border-gray-200 bg-gray-50 sm:col-span-2">
                  <span className="text-gray-400 font-mono uppercase text-xs block">Participation</span>
                  <span className="font-semibold break-words">
                    {selectedParticipant.participation_type}
                    {selectedParticipant.team_name ? ` · Team: ${selectedParticipant.team_name}` : ''}
                    {selectedParticipant.organisation ? ` · Org: ${selectedParticipant.organisation}` : ''}
                  </span>
                </div>
              </div>

              {/* Status & Admin Notes */}
              <div className="p-4 rounded-xl border-2 border-black bg-white space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">Admin Controls</h3>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-xs font-bold text-gray-600">Status:</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="text-xs font-semibold px-2 py-1.5 border border-black rounded-lg"
                  >
                    <option value="registered">Registered</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="dropped">Dropped</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Admin Notes:</label>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Private notes regarding this participant…"
                    className="w-full text-xs p-2 border border-black rounded-lg"
                  />
                </div>
                <div className="flex flex-wrap justify-between items-center gap-2 pt-1">
                  <button
                    onClick={saveParticipantNotes}
                    disabled={savingNotes}
                    className="text-xs font-bold px-3 py-1.5 bg-black text-white rounded-lg hover:bg-gray-800"
                  >
                    {savingNotes ? 'Saving…' : 'Save Notes & Status'}
                  </button>

                  <button
                    onClick={() => openEmailModal(false)}
                    className="text-xs font-bold px-3 py-1.5 bg-red-600 text-white rounded-lg border border-black shadow-[2px_2px_0_#111]"
                  >
                    ✉ Send Email
                  </button>
                </div>
              </div>

              {/* Submissions Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center justify-between">
                  <span>Stage Submissions ({participantSubmissions.length})</span>
                </h3>

                {drawerLoading ? (
                  <p className="text-xs text-gray-500">Loading submissions…</p>
                ) : participantSubmissions.length === 0 ? (
                  <p className="text-xs text-gray-400 p-3 bg-gray-50 rounded-xl border border-gray-200">
                    No stage submissions yet.
                  </p>
                ) : (
                  participantSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-xl border-2 border-black bg-gray-50 space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-extrabold text-sm text-red-600">
                          Stage {sub.stage} ({sub.submission_ref})
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white border border-black font-bold uppercase text-xs">
                          {sub.review_status}
                        </span>
                      </div>
                      <p className="text-gray-500 font-mono text-xs">
                        Submitted: {formatIST(sub.created_at)}
                      </p>

                      {sub.media_link && (
                        <p className="text-blue-600 truncate">
                          Link: <a href={sub.media_link} target="_blank" rel="noreferrer" className="underline font-mono">{sub.media_link}</a>
                        </p>
                      )}

                      {/* Files list */}
                      <div className="pt-2 space-y-1">
                        <span className="font-bold text-gray-700 block">Uploaded Files:</span>
                        {sub.files?.map((f, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between gap-2 p-1.5 bg-white rounded border border-gray-300"
                          >
                            <span className="truncate min-w-0 flex-1 font-mono text-xs">
                              {f.key}: {f.filename}
                            </span>
                            <button
                              onClick={() => downloadStorageFile(f.storage_path, f.filename)}
                              className="text-xs font-bold text-red-600 hover:underline ml-2 shrink-0"
                            >
                              Download
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Email History */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">
                  Email History ({participantEmails.length})
                </h3>
                {participantEmails.length === 0 ? (
                  <p className="text-xs text-gray-400 p-3 bg-gray-50 rounded-xl border border-gray-200">
                    No emails logged for this participant.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {participantEmails.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl border border-gray-300 bg-white text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-gray-800">{log.template_key}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded font-bold text-xs ${
                              log.status === 'sent'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {log.status}
                          </span>
                        </div>
                        <p className="text-gray-600 truncate">{log.subject}</p>
                        <p className="text-gray-400 font-mono text-xs">{formatIST(log.created_at)}</p>
                        {log.error && <p className="text-red-500 font-mono text-xs">{log.error}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Send Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-start sm:items-center justify-center p-2 sm:p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl border-2 border-black p-4 sm:p-6 shadow-2xl space-y-4 my-4">
            <div className="flex items-start sm:items-center justify-between gap-2 border-b pb-3">
              <h2 className="text-base sm:text-lg font-black text-gray-900 break-words min-w-0">
                {bulkMode
                  ? `Send Email to ${selectedIds.size} Selected Participants`
                  : `Send Email to ${selectedParticipant?.name} (${selectedParticipant?.email})`}
              </h2>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="w-8 h-8 rounded-full border border-black font-bold flex items-center justify-center hover:bg-gray-100 shrink-0"
              >
                ✕
              </button>
            </div>

            {emailNotice && (
              <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold rounded-xl">
                {emailNotice}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Choose Template
              </label>
              <select
                value={selectedTemplateKey}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="w-full text-xs font-medium px-3 py-2 border-2 border-black rounded-xl bg-white"
              >
                {templates.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.name} ({t.key})
                  </option>
                ))}
              </select>
            </div>

            {/* Live Preview */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">Preview</label>
              <div className="p-3 bg-gray-50 border border-gray-300 rounded-xl space-y-2">
                <p className="text-xs font-bold text-gray-800">
                  Subject: <span className="font-normal text-gray-600">{emailPreviewSubject}</span>
                </p>
                <div
                  className="p-3 bg-white border border-gray-200 rounded-lg text-xs max-h-60 overflow-y-auto"
                  dangerouslySetInnerHTML={{ __html: emailPreviewHtml }}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="px-4 py-2 border-2 border-black rounded-xl text-xs font-bold hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={sendEmailAction}
                disabled={sendingEmail}
                className="px-5 py-2 bg-red-600 text-white border-2 border-black rounded-xl text-xs font-bold shadow-[2px_2px_0_#111] hover:bg-red-700 disabled:opacity-50"
              >
                {sendingEmail ? 'Dispatching…' : 'Send Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
