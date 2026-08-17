'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { tasksApi, Task } from '../../lib/api';
import { UserCheck, Kanban, Code, ShieldAlert, Bot, ArrowLeft, CheckCircle2, Clock } from 'lucide-react';

export default function MyWorkPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch tasks for default demo project
    tasksApi
      .listByProject('smart-campus-mobility')
      .then((res) => setTasks(res.tasks))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const myTasks = tasks.filter((t) => t.owner?.name?.includes('Alex') || t.owner?.name?.includes('David') || !t.owner);

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8 font-sans space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <Link
            href="/workspace/team-phoenix/project/smart-campus-mobility"
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-400" />
              Developer Personal Workspace
            </h1>
            <p className="text-xs text-zinc-400">Personalized tasks, AI work prompts, and dependency tracking</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-3 py-1 rounded-lg font-mono">
            Alex Chen (Engineering Lead)
          </span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Assigned Tasks List (2 cols) */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Kanban className="w-4 h-4 text-indigo-400" /> Today's Assigned Tasks
          </h2>

          <div className="space-y-3">
            {myTasks.map((t) => (
              <div key={t.id} className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-5 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{t.title}</span>
                  <span
                    className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                      t.status === 'done'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : t.status === 'blocked'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-indigo-500/20 text-indigo-400'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>

                <p className="text-xs text-zinc-400">{t.description}</p>

                <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-500">Branch: {t.suggestedBranch}</span>

                  <Link
                    href={`/workspace/team-phoenix/project/smart-campus-mobility/tasks`}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-md flex items-center gap-1"
                  >
                    <Code className="w-3.5 h-3.5" /> View Work Prompt
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Change Alerts & AI Guidance (1 col) */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Bot className="w-4 h-4 text-purple-400" /> Personal AI Assistant
          </h2>

          <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-5 space-y-3">
            <div className="bg-indigo-950/30 border border-indigo-500/30 p-3 rounded-lg text-xs space-y-1">
              <span className="font-semibold text-indigo-300 block">Recommended Next Task:</span>
              <p className="text-zinc-300 text-[11px]">
                Build Live Shuttle Telemetry Streaming Endpoint (Task #3) — priority is Urgent for hackathon submission.
              </p>
            </div>

            <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-xs space-y-1 text-zinc-400">
              <span className="font-semibold text-white block">Project Rule Reminder:</span>
              <p className="text-[11px]">
                Do NOT alter Fastify JWT preHandler parameters in `apps/api/src/lib/auth.ts` without notifying David.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
