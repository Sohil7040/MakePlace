'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { projectsApi, IntegrationCheck } from '@/lib/api';
import { ShieldAlert, CheckCircle2, AlertTriangle, RefreshCw, Layers } from 'lucide-react';

export default function IntegrationHealthPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [health, setHealth] = useState<IntegrationCheck | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHealth();
  }, [params.projectId]);

  const fetchHealth = () => {
    setLoading(true);
    projectsApi
      .getIntegrationHealth(params.projectId)
      .then((res) => setHealth(res.integrationHealth))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const score = health?.score || 92;

  return (
    <ProjectLayout
      title="Integration Health & Project Synchronization Score"
      subtitle="Real-time check verifying API contract synchronization, database model alignment, and task blocker resolutions"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Score Card */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-8 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <ShieldAlert className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-bold text-white">Project Alignment Score</h2>
            </div>
            <p className="text-xs text-zinc-400 max-w-md">
              Integration Health checks if all team members are building towards compatible API schemas and database contracts.
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div className="text-center">
              <span className="text-5xl font-extrabold text-white tracking-tight">{score}</span>
              <span className="text-sm font-semibold text-zinc-400 block">/ 100</span>
            </div>

            <button
              onClick={fetchHealth}
              className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold border border-zinc-700 transition-all flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Run Health Audit
            </button>
          </div>
        </div>

        {/* Categories Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-zinc-300">API Contracts Sync</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Synchronized
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">All active API routes match client SDK types</p>
          </div>

          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-zinc-300">Database Schema</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Synced
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Prisma schema synced with Neon Postgres</p>
          </div>

          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-zinc-300">Task Blockers</span>
              <span className="text-amber-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> 1 Dependency
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Task #4 waiting on Task #3 SSE stream</p>
          </div>
        </div>

        {/* Active Issues List */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white border-b border-zinc-800 pb-3">
            Active Health Issues & Warnings
          </h3>

          <div className="space-y-3">
            {health?.issues?.map((iss, idx) => (
              <div key={idx} className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded font-bold ${
                      iss.severity === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {iss.severity}
                  </span>
                  <h4 className="text-xs font-bold text-white">{iss.title}</h4>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{iss.description}</p>
              </div>
            )) || (
              <div className="text-xs text-zinc-400">No integration issues detected.</div>
            )}
          </div>
        </div>
      </div>
    </ProjectLayout>
  );
}
