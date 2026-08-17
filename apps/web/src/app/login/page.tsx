'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, setToken } from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('alex@align.dev');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { token } = await authApi.login(email, password);
      setToken(token);
      router.push('/workspace/team-phoenix/project/smart-campus-mobility');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111210] text-[#F2F3EE] flex items-center justify-center p-6 font-sans text-xs">
      <div className="w-full max-w-sm bg-[#181A17] border border-[#2A2D28] rounded p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-medium tracking-wide text-[#F2F3EE] uppercase">ALIGN</h1>
          <p className="text-xs text-[#777C73]">Project Context & Alignment Platform</p>
        </div>

        {error && (
          <div className="p-2.5 bg-[#3B2525] border border-[#B87575]/30 text-[#B87575] rounded text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider block">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#111210] border border-[#2A2D28] rounded px-3 py-2 text-xs text-[#F2F3EE] focus:outline-none focus:border-[#89A895]"
              placeholder="alex@align.dev"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#777C73] uppercase tracking-wider block">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#111210] border border-[#2A2D28] rounded px-3 py-2 text-xs text-[#F2F3EE] focus:outline-none focus:border-[#89A895]"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-[#26352D] text-[#89A895] hover:bg-[#89A895] hover:text-[#111210] rounded transition-colors text-xs font-medium"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#2A2D28] text-center text-[#777C73]">
          Demo: <span className="font-mono text-[#89A895]">alex@align.dev / password123</span>
        </div>
      </div>
    </div>
  );
}

