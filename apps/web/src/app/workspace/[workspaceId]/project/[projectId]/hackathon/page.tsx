'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { hackathonApi } from '@/lib/api';
import { Flame, Clock, Scissors, Zap, CheckSquare, Video, ShieldAlert, Sparkles } from 'lucide-react';

export default function HackathonModePage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [hoursInput, setHoursInput] = useState(6);
  const [plan, setPlan] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPlan(6);
  }, [params.projectId]);

  const fetchPlan = (hours: number) => {
    setLoading(true);
    hackathonApi
      .getPlan(params.projectId, hours)
      .then((res) => setPlan(res.hackathonPlan))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  return (
    <ProjectLayout
      title="🔥 Hackathon Mode — Emergency Scope Optimizer"
      subtitle="Maximize demo completion probability when time is running out"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Countdown Header Banner */}
        <div className="bg-gradient-to-r from-amber-950/60 via-rose-950/60 to-zinc-900 border border-amber-500/40 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
              <span className="text-xs font-bold text-amber-400 tracking-wider uppercase">
                EMERGENCY HACKATHON MODE ACTIVE
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Time Remaining Optimizer</h2>
            <p className="text-xs text-zinc-300">
              Gemini analyzes team workload and dependencies to cut non-essential features and optimize the demo pitch window.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-zinc-950/80 p-3 rounded-xl border border-zinc-800 shrink-0">
            <Clock className="w-5 h-5 text-amber-400" />
            <div>
              <span className="text-xs text-zinc-400 block font-semibold">Remaining Hours:</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={hoursInput}
                  onChange={(e) => setHoursInput(Number(e.target.value))}
                  className="w-14 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-sm font-bold text-white text-center"
                />
                <button
                  onClick={() => fetchPlan(hoursInput)}
                  disabled={loading}
                  className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded shadow transition-all"
                >
                  {loading ? 'Recalculating...' : 'Recalculate Plan'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 2 Column: Features to Cut vs Critical Path Focus */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Features TO CUT */}
          <div className="bg-zinc-900/90 border border-red-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-red-400 font-bold text-sm border-b border-zinc-800 pb-3">
              <Scissors className="w-5 h-5" /> Features to CUT (Save Time)
            </div>

            <div className="space-y-3">
              {plan?.featuresToCut?.map((f: any, idx: number) => (
                <div key={idx} className="bg-zinc-950 p-4 rounded-xl border border-red-500/20 space-y-1">
                  <span className="text-xs font-bold text-red-300 flex items-center gap-2">
                    🚫 {f.featureName}
                  </span>
                  <p className="text-[11px] text-zinc-400">{f.reason}</p>
                </div>
              )) || (
                <div className="text-xs text-zinc-400">Features to cut will appear here.</div>
              )}
            </div>
          </div>

          {/* CRITICAL PATH FOCUS */}
          <div className="bg-zinc-900/90 border border-emerald-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm border-b border-zinc-800 pb-3">
              <Zap className="w-5 h-5" /> Critical Path Features to FOCUS
            </div>

            <div className="space-y-3">
              {plan?.criticalFeaturesToFocus?.map((feat: string, idx: number) => (
                <div key={idx} className="bg-zinc-950 p-4 rounded-xl border border-emerald-500/20 flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                    {idx + 1}
                  </div>
                  <span className="text-xs font-bold text-white">{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Demo Pitch Script Outline & Submission Checklist */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 3-Minute Demo Pitch Script */}
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm border-b border-zinc-800 pb-3">
              <Video className="w-5 h-5" /> Recommended 3-Minute Pitch Script
            </div>

            <div className="space-y-2 text-xs font-mono">
              {plan?.demoScript?.map((step: string, idx: number) => (
                <div key={idx} className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-zinc-300">
                  {step}
                </div>
              ))}
            </div>
          </div>

          {/* Submission Checklist */}
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm border-b border-zinc-800 pb-3">
              <CheckSquare className="w-5 h-5" /> Final Hackathon Submission Checklist
            </div>

            <div className="space-y-2.5">
              {plan?.submissionChecklist?.map((item: any, idx: number) => (
                <div key={idx} className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={item.done}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-zinc-900 border-zinc-700"
                  />
                  <span className="text-xs text-zinc-200 font-medium">{item.item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ProjectLayout>
  );
}
