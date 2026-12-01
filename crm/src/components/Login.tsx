import React, { useState } from 'react';
import { supabase } from '../supabase';

interface LoginProps {
  onLoginSuccess: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (authError || !authData.user) {
        throw new Error(authError?.message || 'Invalid credentials');
      }

      // Check if user is in admins table via RPC
      const { data: isAdmin, error: rpcErr } = await supabase.rpc('check_is_admin');
      
      let authorized = !!isAdmin;
      if (rpcErr || isAdmin === null) {
        // Fallback to direct query
        const { data: adminRow } = await supabase
          .from('admins')
          .select('user_id')
          .eq('user_id', authData.user.id)
          .maybeSingle();
        authorized = !!adminRow;
      }

      if (!authorized) {
        await supabase.auth.signOut();
        throw new Error('Not authorised: your account is not registered as an admin');
      }

      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border-2 border-black p-5 sm:p-8 shadow-[6px_6px_0_#111]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-red-600 border-2 border-black text-white font-extrabold flex items-center justify-center text-base shadow-[2px_2px_0_#111] shrink-0">
            TAS
          </div>
          <div>
            <h1 className="font-extrabold text-xl sm:text-2xl leading-tight font-display">THE AI SCHOOL</h1>
            <p className="text-xs text-gray-500 font-mono">Hackathon Back-Office CRM</p>
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold font-display text-gray-900 mb-2">Admin Login</h2>
        <p className="text-sm sm:text-base text-gray-600 mb-6">Enter your authorized administrator credentials.</p>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-base font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-base font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@theaischool.com"
              className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-red-600 text-base font-medium"
            />
          </div>

          <div>
            <label className="block text-base font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-red-600 text-base font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 bg-red-600 text-white font-bold rounded-xl border-2 border-black shadow-[3px_3px_0_#111] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0_#111] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0_#111] transition-all disabled:opacity-50 text-base"
          >
            {loading ? 'Authenticating…' : 'Sign In to CRM'}
          </button>
        </form>

        <p className="mt-8 text-center text-base text-gray-500 font-mono">
          Admins only · Access verified via Supabase RLS
        </p>
      </div>
    </div>
  );
};
