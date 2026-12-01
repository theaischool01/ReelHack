import React, { useEffect, useState } from 'react';
import { supabase, formatIST } from '../supabase';
import { StageDeadline } from '../types';

export const Dashboard: React.FC<{ onNavigateToParticipants: (filter?: string) => void }> = ({
  onNavigateToParticipants,
}) => {
  const [stats, setStats] = useState({
    totalRegistrations: 0,
    registrationsToday: 0,
    stage1Submissions: 0,
    stage2Submissions: 0,
    stage3Submissions: 0,
    registeredNeverSubmitted: 0,
  });
  const [deadlines, setDeadlines] = useState<StageDeadline[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      // 1. Total participants
      const { data: participants, error: pErr } = await supabase
        .from('participants')
        .select('id, created_at, status');

      if (pErr) throw pErr;

      const total = participants?.length || 0;

      // Registrations today (IST)
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const todayCount = participants?.filter((p) => p.created_at >= todayStart).length || 0;

      // 2. Submissions
      const { data: submissions, error: sErr } = await supabase
        .from('submissions')
        .select('participant_id, stage');

      if (sErr) throw sErr;

      const s1 = submissions?.filter((s) => s.stage === 1).length || 0;
      const s2 = submissions?.filter((s) => s.stage === 2).length || 0;
      const s3 = submissions?.filter((s) => s.stage === 3).length || 0;

      const submitterSet = new Set(submissions?.map((s) => s.participant_id));
      const neverSubmitted = participants?.filter((p) => !submitterSet.has(p.id)).length || 0;

      setStats({
        totalRegistrations: total,
        registrationsToday: todayCount,
        stage1Submissions: s1,
        stage2Submissions: s2,
        stage3Submissions: s3,
        registeredNeverSubmitted: neverSubmitted,
      });

      // 3. Stage deadlines
      const { data: dData } = await supabase
        .from('stage_deadlines')
        .select('*')
        .order('stage', { ascending: true });

      if (dData) setDeadlines(dData);
    } catch (err: any) {
      console.error('Error fetching dashboard stats:', err);
      alert('Dashboard fetch error: ' + (err.message || JSON.stringify(err)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getCountdown = (deadlineAt: string) => {
    const diff = new Date(deadlineAt).getTime() - new Date().getTime();
    if (diff <= 0) return { text: 'Deadline Passed', passed: true };
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    if (days > 0) return { text: `${days}d ${hours}h left`, passed: false };
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    return { text: `${hours}h ${minutes}m left`, passed: false };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black font-display text-gray-900 tracking-tight">Hackathon Overview</h1>
          <p className="text-xs sm:text-sm text-gray-500">Live metrics & upcoming deadlines in IST</p>
        </div>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="text-xs sm:text-sm font-bold px-3.5 sm:px-4 py-2 border border-black rounded-lg bg-white shadow-[2px_2px_0_#111] hover:bg-gray-50 active:translate-x-[1px] active:translate-y-[1px] shrink-0"
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* 6 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        <div
          onClick={() => onNavigateToParticipants()}
          className="cursor-pointer bg-white p-4 sm:p-5 rounded-2xl border-2 border-black shadow-[4px_4px_0_#111] hover:translate-y-[-2px] transition-transform"
        >
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500">Total Registrations</p>
          <p className="text-3xl sm:text-4xl font-black font-display text-gray-900 mt-2">{stats.totalRegistrations}</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 font-mono">All-time signups</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-black shadow-[4px_4px_0_#111]">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-red-600">Registered Today</p>
          <p className="text-3xl sm:text-4xl font-black font-display text-red-600 mt-2">{stats.registrationsToday}</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 font-mono">Since 00:00 IST</p>
        </div>

        <div
          onClick={() => onNavigateToParticipants('no_submission')}
          className="cursor-pointer bg-amber-50 p-4 sm:p-5 rounded-2xl border-2 border-black shadow-[4px_4px_0_#111] hover:translate-y-[-2px] transition-transform"
        >
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-800">Never Submitted</p>
          <p className="text-3xl sm:text-4xl font-black font-display text-amber-900 mt-2">{stats.registeredNeverSubmitted}</p>
          <p className="text-xs sm:text-sm text-amber-700 mt-1 font-mono">Needs stage 1 reminder</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-black shadow-[4px_4px_0_#111]">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500">Stage 1 Submissions</p>
          <p className="text-3xl sm:text-4xl font-black font-display text-gray-900 mt-2">{stats.stage1Submissions}</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 font-mono">Concept & Screenplay</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-black shadow-[4px_4px_0_#111]">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500">Stage 2 Submissions</p>
          <p className="text-3xl sm:text-4xl font-black font-display text-gray-900 mt-2">{stats.stage2Submissions}</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 font-mono">Frames & Motion</p>
        </div>

        <div className="bg-emerald-50 p-4 sm:p-5 rounded-2xl border-2 border-black shadow-[4px_4px_0_#111]">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-800">Stage 3 (Final Cut)</p>
          <p className="text-3xl sm:text-4xl font-black font-display text-emerald-900 mt-2">{stats.stage3Submissions}</p>
          <p className="text-xs sm:text-sm text-emerald-700 mt-1 font-mono">Finished Videos</p>
        </div>
      </div>

      {/* Upcoming Deadlines */}
      <div className="bg-white rounded-2xl border-2 border-black p-4 sm:p-6 shadow-[4px_4px_0_#111]">
        <h2 className="text-lg sm:text-xl font-bold font-display text-gray-900 mb-4 flex items-center gap-2">
          <span>⏳</span> Stage Deadlines & Countdown
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {deadlines.map((d) => {
            const cd = getCountdown(d.deadline_at);
            return (
              <div
                key={d.stage}
                className="p-4 rounded-xl border-2 border-black bg-gray-50 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-sm">Stage {d.stage}</span>
                  <span
                    className={`text-xs sm:text-sm font-bold px-2.5 sm:px-3 py-1 rounded-full border border-black ${
                      cd.passed ? 'bg-gray-200 text-gray-700' : 'bg-yellow-300 text-black'
                    }`}
                  >
                    {cd.text}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-mono">Opens: {formatIST(d.opens_at)}</p>
                  <p className="text-xs font-bold text-gray-800 font-mono mt-0.5">
                    Deadline: {formatIST(d.deadline_at)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
