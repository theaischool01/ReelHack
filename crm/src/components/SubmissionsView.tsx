import React, { useEffect, useState } from 'react';
import { supabase, formatIST } from '../supabase';
import { Submission, Participant } from '../types';
import { getProblemStatementLabel } from '../constants';

export const SubmissionsView: React.FC = () => {
  const [activeStage, setActiveStage] = useState<1 | 2 | 3>(1);
  const [activeTab, setActiveTab] = useState<'submitted' | 'not_submitted'>('submitted');
  const [submissions, setSubmissions] = useState<(Submission & { participant: Participant })[]>([]);
  const [notSubmittedParticipants, setNotSubmittedParticipants] = useState<Participant[]>([]);
  const [filterReviewStatus, setFilterReviewStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const fetchStageData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'submitted') {
        let query = supabase
          .from('submissions')
          .select('*, participant:participants(*)')
          .eq('stage', activeStage)
          .order('created_at', { ascending: false });

        if (filterReviewStatus !== 'all') {
          query = query.eq('review_status', filterReviewStatus);
        }

        const { data, error } = await query;
        if (error) throw error;
        setSubmissions((data as any) || []);
      } else {
        // Find participants who have NOT submitted this stage
        const { data: allParticipants } = await supabase
          .from('participants')
          .select('*')
          .neq('status', 'dropped')
          .order('created_at', { ascending: false });

        const { data: stageSubs } = await supabase
          .from('submissions')
          .select('participant_id')
          .eq('stage', activeStage);

        const submittedIds = new Set(stageSubs?.map((s) => s.participant_id));
        const missing = (allParticipants || []).filter((p) => !submittedIds.has(p.id));
        setNotSubmittedParticipants(missing);
      }
    } catch (err) {
      console.error('Error fetching submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStageData();
  }, [activeStage, activeTab, filterReviewStatus]);

  const updateReviewStatus = async (submissionId: string, newStatus: Submission['review_status']) => {
    try {
      const { error } = await supabase
        .from('submissions')
        .update({ review_status: newStatus })
        .eq('id', submissionId);

      if (error) throw error;

      setSubmissions((prev) =>
        prev.map((s) => (s.id === submissionId ? { ...s, review_status: newStatus } : s))
      );
    } catch (err: any) {
      alert('Error updating status: ' + err.message);
    }
  };

  const downloadFile = async (storagePath: string, _filename?: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('submissions')
        .createSignedUrl(storagePath, 300);

      if (error || !data?.signedUrl) throw error || new Error('Failed to generate link');
      window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      alert('Download error: ' + err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black font-display text-gray-900 tracking-tight">Submissions</h1>
        <p className="text-xs sm:text-sm text-gray-500">Review participant submissions grouped by hackathon stage</p>
      </div>

      {/* Stage Selector Tabs */}
      <div className="flex overflow-x-auto border-b-2 border-black gap-1.5 sm:gap-2">
        {([1, 2, 3] as const).map((stageNum) => (
          <button
            key={stageNum}
            onClick={() => setActiveStage(stageNum)}
            className={`px-3.5 sm:px-6 py-2.5 sm:py-3 font-extrabold text-xs sm:text-sm rounded-t-xl border-t-2 border-x-2 border-black transition-all whitespace-nowrap shrink-0 ${
              activeStage === stageNum
                ? 'bg-red-600 text-white shadow-[0_-2px_0_#111]'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            Stage {stageNum}: {stageNum === 1 ? 'Screenplay' : stageNum === 2 ? 'Frames & Motion' : 'Final Cut'}
          </button>
        ))}
      </div>

      {/* Sub Tabs: Submitted vs Not Submitted */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border-2 border-black shadow-[3px_3px_0_#111]">
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('submitted')}
            className={`flex-1 sm:flex-initial text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 rounded-xl border border-black text-center ${
              activeTab === 'submitted' ? 'bg-black text-white' : 'bg-gray-50 hover:bg-gray-100'
            }`}
          >
            Submitted Work
          </button>
          <button
            onClick={() => setActiveTab('not_submitted')}
            className={`flex-1 sm:flex-initial text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 rounded-xl border border-black text-center ${
              activeTab === 'not_submitted' ? 'bg-black text-white' : 'bg-gray-50 hover:bg-gray-100'
            }`}
          >
            Not Submitted Yet
          </button>
        </div>

        {activeTab === 'submitted' && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label className="text-xs sm:text-sm font-bold text-gray-700 whitespace-nowrap">Review Status:</label>
            <select
              value={filterReviewStatus}
              onChange={(e) => setFilterReviewStatus(e.target.value)}
              className="flex-1 sm:flex-initial text-xs sm:text-sm font-semibold px-3 py-1.5 border border-black rounded-xl bg-white"
            >
              <option value="all">All Reviews</option>
              <option value="submitted">Submitted</option>
              <option value="reviewed">Reviewed</option>
              <option value="needs_changes">Needs Changes</option>
            </select>
          </div>
        )}
      </div>

      {/* Submissions Table / Mobile Cards */}
      <div className="bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0_#111] overflow-hidden">
        {activeTab === 'submitted' ? (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-gray-200">
              {loading ? (
                <p className="p-6 text-center text-sm text-gray-500 font-medium">
                  Loading submissions for Stage {activeStage}…
                </p>
              ) : submissions.length === 0 ? (
                <p className="p-6 text-center text-sm text-gray-500 font-medium">
                  No submissions found for Stage {activeStage}.
                </p>
              ) : (
                submissions.map((s) => (
                  <div key={s.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-xs text-red-600 block">
                          {s.submission_ref}
                        </span>
                        <span className="font-bold text-sm text-gray-900 block break-words">{s.participant?.name}</span>
                        <span className="text-gray-500 text-xs font-mono block break-all">
                          {s.participant?.registration_id} · {s.participant?.email}
                        </span>
                      </div>
                      <select
                        value={s.review_status}
                        onChange={(e) =>
                          updateReviewStatus(s.id, e.target.value as Submission['review_status'])
                        }
                        className={`text-xs font-bold px-2 py-1.5 rounded-lg border border-black shrink-0 ${
                          s.review_status === 'reviewed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : s.review_status === 'needs_changes'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        <option value="submitted">Submitted</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="needs_changes">Needs Changes</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-gray-900">
                        {getProblemStatementLabel(s.participant?.problem_statement)}
                      </span>
                      <span className="font-mono text-gray-500">{formatIST(s.created_at)}</span>
                    </div>

                    {s.files && s.files.length > 0 && (
                      <div className="space-y-1.5">
                        {s.files.map((f, i) => (
                          <button
                            key={i}
                            onClick={() => downloadFile(f.storage_path, f.filename)}
                            className="w-full text-left text-xs font-medium text-blue-700 hover:underline bg-blue-50 px-2.5 py-1.5 rounded border border-blue-200 truncate"
                          >
                            📄 {f.key}: {f.filename}
                          </button>
                        ))}
                      </div>
                    )}

                    {s.media_link && (
                      <a
                        href={s.media_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs text-blue-600 font-medium underline break-all"
                      >
                        🔗 Open Media Link
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-black font-extrabold uppercase tracking-wider text-gray-700">
                  <th className="p-3">Ref / Participant</th>
                  <th className="p-3">Challenge</th>
                  <th className="p-3">Submitted At (IST)</th>
                  <th className="p-3">Uploaded Files</th>
                  <th className="p-3">Media Link</th>
                  <th className="p-3">Review Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500 font-medium">
                      Loading submissions for Stage {activeStage}…
                    </td>
                  </tr>
                ) : submissions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500 font-medium">
                      No submissions found for Stage {activeStage}.
                    </td>
                  </tr>
                ) : (
                  submissions.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="p-3">
                        <span className="font-mono font-bold text-red-600 block">
                          {s.submission_ref}
                        </span>
                        <span className="font-bold text-gray-900 block">{s.participant?.name}</span>
                        <span className="text-gray-500 text-xs font-mono">
                          {s.participant?.registration_id} · {s.participant?.email}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-gray-900">
                        {getProblemStatementLabel(s.participant?.problem_statement)}
                      </td>
                      <td className="p-3 font-mono text-gray-600">{formatIST(s.created_at)}</td>
                      <td className="p-3">
                        <div className="space-y-1">
                          {s.files?.map((f, i) => (
                            <button
                              key={i}
                              onClick={() => downloadFile(f.storage_path, f.filename)}
                              className="block text-left text-xs font-medium text-blue-700 hover:underline bg-blue-50 px-2 py-0.5 rounded border border-blue-200"
                            >
                              📄 {f.key}: {f.filename}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="p-3">
                        {s.media_link ? (
                          <a
                            href={s.media_link}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-blue-600 font-medium underline truncate block max-w-[180px]"
                          >
                            🔗 Open Media Link
                          </a>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          value={s.review_status}
                          onChange={(e) =>
                            updateReviewStatus(s.id, e.target.value as Submission['review_status'])
                          }
                          className={`text-sm font-bold px-2.5 py-1.5 rounded-lg border border-black ${
                            s.review_status === 'reviewed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : s.review_status === 'needs_changes'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          <option value="submitted">Submitted</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="needs_changes">Needs Changes</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          </>
        ) : (
          <>
            {/* Mobile Card View - Not Submitted */}
            <div className="md:hidden divide-y divide-gray-200">
              {loading ? (
                <p className="p-6 text-center text-sm text-gray-500 font-medium">
                  Finding participants with pending Stage {activeStage} submissions…
                </p>
              ) : notSubmittedParticipants.length === 0 ? (
                <p className="p-6 text-center text-sm text-gray-500 font-medium">
                  All registered participants have submitted Stage {activeStage}!
                </p>
              ) : (
                notSubmittedParticipants.map((p) => (
                  <div key={p.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-xs text-red-600 block">
                          {p.registration_id}
                        </span>
                        <span className="font-bold text-sm text-gray-900 block break-words">{p.name}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-gray-100 border border-gray-300 shrink-0">
                        {p.status}
                      </span>
                    </div>
                    <div className="text-xs space-y-0.5">
                      <p className="text-gray-900 break-all">{p.email}</p>
                      <p className="text-gray-500 font-mono">{p.phone}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                      <span className="font-semibold text-gray-900">
                        {getProblemStatementLabel(p.problem_statement)}
                      </span>
                      <span className="font-mono text-gray-500">{formatIST(p.created_at)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table View - Not Submitted */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-amber-50 border-b-2 border-black font-extrabold uppercase tracking-wider text-amber-900">
                  <th className="p-3">Participant ID & Name</th>
                  <th className="p-3">Email & Phone</th>
                  <th className="p-3">Problem Statement</th>
                  <th className="p-3">Current Status</th>
                  <th className="p-3">Registered (IST)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-500 font-medium">
                      Finding participants with pending Stage {activeStage} submissions…
                    </td>
                  </tr>
                ) : notSubmittedParticipants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-500 font-medium">
                      All registered participants have submitted Stage {activeStage}!
                    </td>
                  </tr>
                ) : (
                  notSubmittedParticipants.map((p) => (
                    <tr key={p.id} className="hover:bg-amber-50/50">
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
                      <td className="p-3 font-semibold text-gray-900">
                        {getProblemStatementLabel(p.problem_statement)}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold uppercase bg-gray-100 border border-gray-300">
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-gray-500">{formatIST(p.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
