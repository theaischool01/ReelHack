import React, { useEffect, useState } from 'react';
import { supabase, formatIST } from '../supabase';
import { StageDeadline } from '../types';

export const SettingsView: React.FC = () => {
  const [deadlines, setDeadlines] = useState<StageDeadline[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [senderName, setSenderName] = useState('THE AI SCHOOL');
  const [replyTo, setReplyTo] = useState('hackathon@resend.dev');
  const [notice, setNotice] = useState<string | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('stage_deadlines')
        .select('*')
        .order('stage', { ascending: true });

      if (error) throw error;
      setDeadlines(data || []);
    } catch (err) {
      console.error('Error fetching settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleDeadlineChange = (
    stage: 1 | 2 | 3,
    field: 'opens_at' | 'deadline_at',
    val: string
  ) => {
    setDeadlines((prev) =>
      prev.map((d) => (d.stage === stage ? { ...d, [field]: val } : d))
    );
  };

  const saveDeadlines = async () => {
    setSaving(true);
    setNotice(null);
    try {
      for (const d of deadlines) {
        const { error } = await supabase
          .from('stage_deadlines')
          .update({
            opens_at: new Date(d.opens_at).toISOString(),
            deadline_at: new Date(d.deadline_at).toISOString(),
          })
          .eq('stage', d.stage);

        if (error) throw error;
      }
      setNotice('Stage deadlines saved successfully!');
    } catch (err: any) {
      setNotice('Error saving deadlines: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black font-display text-gray-900 tracking-tight">Hackathon Settings</h1>
        <p className="text-xs sm:text-sm text-gray-500">
          Configure stage submission windows and email sender branding
        </p>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl">
          {notice}
        </div>
      )}

      {/* Stage Deadlines Configuration */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border-2 border-black shadow-[4px_4px_0_#111] space-y-4">
        <h2 className="text-base sm:text-lg font-black font-display text-gray-900 uppercase tracking-wider">
          Stage Deadlines (3 Stages)
        </h2>
        <p className="text-xs sm:text-sm text-gray-600">
          Submissions outside these dates are automatically blocked by the server RPC with IST date notices.
        </p>

        {loading ? (
          <p className="text-sm text-gray-600">Loading stage deadlines…</p>
        ) : (
          <div className="space-y-4">
            {deadlines.map((d) => (
              <div key={d.stage} className="p-3.5 sm:p-4 rounded-xl border border-gray-300 bg-gray-50 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="font-extrabold text-sm text-red-600">
                    Stage {d.stage}: {d.stage === 1 ? 'Screenplay' : d.stage === 2 ? 'Frames & Motion' : 'Final Cut'}
                  </span>
                  <span className="text-xs font-mono text-gray-500">
                    Current Deadline: {formatIST(d.deadline_at)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                      Opens At
                    </label>
                    <input
                      type="datetime-local"
                      value={d.opens_at ? d.opens_at.slice(0, 16) : ''}
                      onChange={(e) => handleDeadlineChange(d.stage, 'opens_at', e.target.value)}
                      className="w-full text-sm font-medium px-3 py-2 border border-black rounded-lg bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                      Deadline At
                    </label>
                    <input
                      type="datetime-local"
                      value={d.deadline_at ? d.deadline_at.slice(0, 16) : ''}
                      onChange={(e) => handleDeadlineChange(d.stage, 'deadline_at', e.target.value)}
                      className="w-full text-sm font-medium px-3 py-2 border border-black rounded-lg bg-white"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={saveDeadlines}
              disabled={saving}
              className="w-full sm:w-auto px-5 py-2.5 bg-red-600 text-white font-bold text-xs rounded-xl border-2 border-black shadow-[2px_2px_0_#111] hover:bg-red-700 disabled:opacity-50"
            >
              {saving ? 'Saving Deadlines…' : 'Save Stage Deadlines'}
            </button>
          </div>
        )}
      </div>

      {/* Email Sender & Reply-To */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border-2 border-black shadow-[4px_4px_0_#111] space-y-4">
        <h2 className="text-base sm:text-lg font-black font-display text-gray-900 uppercase tracking-wider">
          Email Sender & Reply-To
        </h2>
        <p className="text-xs sm:text-sm text-gray-600">
          Defaults configured for Resend in Supabase Edge Functions environment.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
              Sender Display Name
            </label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="w-full text-sm font-medium px-3 py-2 border border-black rounded-xl bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
              Reply-To Email Address
            </label>
            <input
              type="email"
              value={replyTo}
              onChange={(e) => setReplyTo(e.target.value)}
              className="w-full text-sm font-medium px-3 py-2 border border-black rounded-xl bg-white"
            />
          </div>
        </div>

        <button
          onClick={() => alert('Sender details configured via EMAIL_FROM edge function environment secret.')}
          className="w-full sm:w-auto px-4 py-2 bg-black text-white font-bold text-xs rounded-xl hover:bg-gray-800"
        >
          Update Sender Settings
        </button>
      </div>
    </div>
  );
};
